import dotenv from 'dotenv';
dotenv.config();

import { Resend } from 'resend';
import Database from 'better-sqlite3';

const db = new Database('./contact.db');
const resend = new Resend(process.env.RESEND_API_KEY);

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: 'Method Not Allowed',
    };
  }

  try {
    const data = JSON.parse(event.body);
    const { name, email, company, service, message } = data;

    // 1. Save to SQLite
    const createTable = `
      CREATE TABLE IF NOT EXISTS contacts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT,
        company TEXT,
        service TEXT,
        message TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )`;
    db.prepare(createTable).run();

    const insert = `
      INSERT INTO contacts (name, email, company, service, message)
      VALUES (?, ?, ?, ?, ?)`;
    db.prepare(insert).run(name, email, company, service, message);

    // 2. Email to Admin — no logo / no link
    const styledAdminEmail = (content) => `
      <div style="font-family: Arial, sans-serif; font-size: 16px; color: #333; max-width: 600px; margin: auto;">
        ${content}
        <hr style="border: none; border-top: 1px solid #ccc; margin: 24px 0;" />
        <p style="font-size: 14px; color: #777;">JeenBake Creative Studio<br><a href="https://jeenbake.com" style="color: #0066cc;">jeenbake.com</a></p>
      </div>
    `;

    await resend.emails.send({
      from: process.env.RESEND_FROM,
      to: [process.env.RESEND_FROM],
      subject: `Website Inquiry: ${name} | ${company} | ${service}`,
      html: styledAdminEmail(`
        <h2 style="color: #0066cc;">New Inquiry — ${new Date().toLocaleDateString('en-IN', {
          day: '2-digit', month: 'short', year: 'numeric'
        })}</h2>

        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Company:</strong> ${company}</p>
        <p><strong>Service:</strong> ${service}</p>
        <p><strong>Message:</strong></p>
        <blockquote style="background-color: #f9f9f9; padding: 12px; border-left: 4px solid #0066cc;">
          ${message}
        </blockquote>
      `),
    });

    // 3. Email to User — with JeenBake link
    const styledUserEmail = (content) => `
      <div style="font-family: Arial, sans-serif; font-size: 16px; color: #333; max-width: 600px; margin: auto;">
        <div style="padding: 16px 0; border-bottom: 2px solid #0066cc; margin-bottom: 24px;">
          <h2 style="margin: 0;">
            <a href="https://www.jeenbake.com" style="text-decoration: none; color: #0066cc;">JeenBake</a>
          </h2>
        </div>
        ${content}
        <hr style="border: none; border-top: 1px solid #ccc; margin: 24px 0;" />
        <p style="font-size: 14px; color: #777;">JeenBake Creative Studio<br><a href="https://jeenbake.com" style="color: #0066cc;">jeenbake.com</a></p>
      </div>
    `;

    await resend.emails.send({
      from: process.env.RESEND_FROM,
      to: [email],
      subject: `Hi ${name} — Thanks for contacting JeenBake!`,
      html: styledUserEmail(`
        <p>Hi ${name},</p>
        <p>Thanks for contacting <strong>JeenBake Creative Studio</strong> about <strong style="color: #0066cc;">${service}</strong>.</p>
        <p>We’ve received your message and will get back to you shortly.</p>

        <p><em>Here’s a copy of your message:</em></p>
        <blockquote style="background-color: #f9f9f9; padding: 12px; border-left: 4px solid #0066cc;">
          ${message}
        </blockquote>

        <p style="margin-top: 24px;">Warm regards,<br><strong>Team JeenBake</strong></p>
      `),
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Message sent and saved successfully.' }),
    };

  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' }),
    };
  }
}
