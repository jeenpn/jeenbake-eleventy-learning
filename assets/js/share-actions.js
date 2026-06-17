document.addEventListener('DOMContentLoaded', () => {
  const currentUrl = encodeURIComponent(window.location.href);
  const pageTitle = encodeURIComponent(document.title);
  const subTitleRaw = document.querySelector('.sub-title')?.innerText || '';
  const pageSubTitle = encodeURIComponent(subTitleRaw);


  // Configure share links to open in new tab
  const configureShareLink = (element, url) => {
    if (element) {
      element.href = url;
      // Skip target="_blank" for email and copy links
      if (!element.id.includes('share-email') && !element.id.includes('share-copy')) {
        element.target = '_blank';
        element.rel = 'noopener noreferrer';
      }
    }
  };

  // Set up all share links
  // ✨ WhatsApp message formatting
const pageDescription = document.querySelector('meta[name="description"]')?.content || 
                       document.querySelector('.blog-post p')?.innerText?.trim() || '';
const keyPoints = Array.from(document.querySelectorAll('.blog-post h2'))
  .slice(0, 3)
  .map(h => `• ${h.innerText.trim()}`);

// Unicode-escaped emojis:
const messageText = 
`╔══════════════════════════════╗
  *${document.title}*
╚══════════════════════════════╝

${pageDescription.substring(0, 120)}${pageDescription.length > 120 ? '...' : ''}

■■■ KEY POINTS ■■■
${keyPoints.map(point => point.startsWith('•') ? `▸ ${point.substring(1)}` : `▸ ${point}`).join('\n')}

══════════════════════════════
→ Read full post: ${window.location.href.replace(window.location.origin, 'https://yourdomain.com')} ↗`;

configureShareLink(document.getElementById('share-whatsapp'), `https://wa.me/?text=${encodeURIComponent(messageText)}`);




// ✅ BULLETPROOF LINKEDIN SHARE
const linkedInShare = () => {
  const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`;

  // Move this inside the function
  const pageDescription = document.querySelector('meta[name="description"]')?.content || 
                          document.querySelector('.blog-post p')?.innerText?.trim() || '';

  const message = `📌 ${document.title}\n\n${pageDescription.substring(0, 200)}\n\nRead more: ${window.location.href}\n\n#IndustryInsights`;

  navigator.clipboard.writeText(message)
    .then(() => {
      const toast = document.getElementById('toast');
      toast.textContent = "✓ Message copied. Just paste it in your LinkedIn post!";
      toast.style.display = "block";
      setTimeout(() => toast.style.display = "none", 3000);
    })
    .catch(() => {
      const toast = document.getElementById('toast');
      toast.textContent = "⚠ Couldn't copy message";
      toast.style.display = "block";
      setTimeout(() => toast.style.display = "none", 3000);
    });

  window.open(url, '_blank', 'noopener,noreferrer');
};







  
const facebookShare = () => {
  const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`;

  const message = 
`📖 ${document.title}

${pageDescription.substring(0, 200)}${pageDescription.length > 200 ? '...' : ''}

🔑 Key Points:
${keyPoints.map(h => `• ${h.replace(/^•/, '').trim()}`).join('\n')}

👉 Read more: ${window.location.href}`;

  navigator.clipboard.writeText(message)
    .then(() => {
      const toast = document.getElementById('toast');
      toast.textContent = "✓ Message copied! Paste it in your Facebook post!";
      toast.style.display = "block";
      setTimeout(() => toast.style.display = "none", 3000);
    })
    .catch(() => {
      const toast = document.getElementById('toast');
      toast.textContent = "⚠ Couldn't copy message";
      toast.style.display = "block";
      setTimeout(() => toast.style.display = "none", 3000);
    });

  window.open(url, '_blank', 'noopener,noreferrer');
};








  configureShareLink(document.getElementById('share-telegram'), `https://t.me/share/url?url=${currentUrl}&text=${pageTitle}%0A${pageSubTitle}`);
  configureShareLink(document.getElementById('share-twitter'), `https://twitter.com/intent/tweet?url=${currentUrl}&text=${pageTitle} - ${pageSubTitle}`);

  // Enhanced email link handler
const em = document.getElementById('share-email');
if (em) {
  // Prepare content from page
  const subject = `${document.title}${subTitleRaw ? ` - ${subTitleRaw}` : ''}`;
  const keyPoints = Array.from(document.querySelectorAll('.blog-post h2'))
    .slice(0, -1)
    .map(h => `• ${h.innerText.trim()}`);
  
  // Create formatted email body with branding
  const body = `
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
  ${document.title}
▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒

${pageDescription.substring(0, 120)}${pageDescription.length > 120 ? '...' : ''}

■■■ KEY POINTS ■■■
${keyPoints.join('\n')}

══════════════════════════════
→ Read full post: ${window.location.href}


`;

  em.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    
    // Close share menu
    shareIcons.classList.remove('visible');
    
    // Solution 1: Direct mailto without window.open
    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    // Create hidden link and click it
    const hiddenLink = document.createElement('a');
    hiddenLink.href = mailtoUrl;
    hiddenLink.style.display = 'none';
    document.body.appendChild(hiddenLink);
    hiddenLink.click();
    document.body.removeChild(hiddenLink);
    
    // Fallback check after delay
    setTimeout(() => {
      // Detect if no client opened (only works on some browsers)
      if (document.hasFocus()) {
        // Solution 2: Gmail web fallback
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(gmailUrl, '_blank');
      }
    }, 300);
  });
}





// Copy link handler with toast

const cp = document.getElementById('share-copy');
if (cp) {
  cp.addEventListener('click', (e) => {
    e.preventDefault();
    
    const keyPoints = Array.from(document.querySelectorAll('.blog-post h2'))
      .slice(0, -1)
      .map(h => `• ${h.innerText.trim()}`);
    
    const message = `📌 ${document.title}\n\n${pageDescription.substring(0, 200)}\n\nKey Points:\n${keyPoints.join('\n')}\n\nRead more: ${window.location.href}\n\n#IndustryInsights`;
    
    navigator.clipboard.writeText(message)
      .then(() => {
        const toast = document.getElementById('toast');
        // Simple, reliable display of full title
        toast.innerHTML = `
          <div class="toast-header">✓ Copied formatted message:</div>
          <div class="toast-title">${document.title}</div>
         `;
        toast.style.display = "block";
        setTimeout(() => toast.style.display = "none", 3500);
      })
      .catch(() => {
        const toast = document.getElementById('toast');
        toast.textContent = "⚠ Failed to copy message";
        toast.style.display = "block";
        setTimeout(() => toast.style.display = "none", 3000);
      });
  });
}

  // Mobile Share Button Toggle
  const mobileShareBtn = document.querySelector('.mobile-share-button');
  const shareIcons = document.querySelector('.share-icons');
  
  if (mobileShareBtn && shareIcons) {
    shareIcons.classList.remove('visible');
    
    mobileShareBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      shareIcons.classList.toggle('visible');
    });

    document.addEventListener('click', () => {
      shareIcons.classList.remove('visible');
    });

    shareIcons.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    const shareLinks = document.querySelectorAll('.share-icons a');
    shareLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (!link.id.includes('share-copy') && !link.href.startsWith('mailto:')) {
          setTimeout(() => {
            shareIcons.classList.remove('visible');
          }, 300);
        } else {
          shareIcons.classList.remove('visible');
        }
      });
    });
  }
});
