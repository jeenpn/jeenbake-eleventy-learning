const { DateTime } = require("luxon");
const slugify = require("slugify");
const util = require("util");
const fs = require("fs");
const path = require("path");
const pluginSitemap = require("@quasibit/eleventy-plugin-sitemap");

module.exports = function (eleventyConfig) {
  // ✅ Allow Eleventy to recognize .txt files
  eleventyConfig.addTemplateFormats("txt");

  // ------------------------------
  // 1. Shortcodes
  // ------------------------------
  eleventyConfig.addShortcode("currentYear", () => `${new Date().getFullYear()}`);

  // ------------------------------
  // 2. Filters
  // ------------------------------
  eleventyConfig.addFilter("readableDate", (dateObj) => {
    return DateTime.fromJSDate(dateObj, { zone: 'utc' }).toFormat("MMMM d, yyyy");
  });

eleventyConfig.addFilter("date", (dateObj, format = "yyyy-MM") => {
  return DateTime.fromJSDate(dateObj, { zone: 'utc' }).toFormat(format);
});

eleventyConfig.addFilter("keys", function(obj) {
  return Object.keys(obj || {});
});

  eleventyConfig.addFilter("slug", (input) => {
    if (!input) return '';
    return slugify(input.toString(), {
      lower: true,
      strict: true,
      remove: /[*+~.()'"!:@]/g
    });
  });

  eleventyConfig.addFilter("debug", (value) => {
    return util.inspect(value, { compact: false });
  });

  // ✅ Split content after 3 paragraphs
  eleventyConfig.addFilter("splitAfterParagraph", function (content, n = 3) {
    const parts = content.split("</p>");
    if (parts.length <= n) return [content, ""];
    const before = parts.slice(0, n).join("</p>") + "</p>";
    const after = parts.slice(n).join("</p>");
    return [before, after];
  });

  // ------------------------------
  // 3. Collections
  // ------------------------------
  eleventyConfig.addCollection("blogPosts", (collectionApi) => {
    const now = DateTime.now();
    return collectionApi.getFilteredByTag("post")
      .filter(item => {
        const date = item.date ? DateTime.fromJSDate(item.date) : null;
        const isFuture = date && date > now;
        const isDraft = item.data.draft === true;
        item.data.eleventyExcludeFromSitemap = isDraft || isFuture;
        return !isDraft && !isFuture;
      })
      .reverse();
  });

  eleventyConfig.addCollection("tagList", (collection) => {
    const tagSet = new Set();
    collection.getAll().forEach(item => {
      if (!item.data.tags) return;
      const tags = Array.isArray(item.data.tags) ? item.data.tags : [item.data.tags];
      tags.forEach(tag => {
        if (typeof tag === 'string' && tag !== 'post') {
          tagSet.add(tag);
        }
      });
    });
    return Array.from(tagSet).sort();
  });

  eleventyConfig.addCollection("categories", (collectionApi) => {
    const categoryMap = new Map();
    const now = DateTime.now();
    collectionApi.getFilteredByTag("post").forEach(item => {
      const date = item.date ? DateTime.fromJSDate(item.date) : null;
      const isFuture = date && date > now;
      const isDraft = item.data.draft === true;
      item.data.eleventyExcludeFromSitemap = isDraft || isFuture;
      if (isDraft || isFuture) return;
      const category = item.data.category;
      if (category) {
        const key = category.toLowerCase();
        if (!categoryMap.has(key)) {
          categoryMap.set(key, {
            name: category,
            slug: slugify(category, { lower: true, strict: true }),
            items: [],
          });
        }
        categoryMap.get(key).items.push(item);
      }
    });
    return Array.from(categoryMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  });

  eleventyConfig.addCollection("categoryList", (collectionApi) => {
    const categorySet = new Set();
    const now = DateTime.now();
    collectionApi.getFilteredByTag("post").forEach(item => {
      const date = item.date ? DateTime.fromJSDate(item.date) : null;
      const isFuture = date && date > now;
      const isDraft = item.data.draft === true;
      item.data.eleventyExcludeFromSitemap = isDraft || isFuture;
      if (!isDraft && !isFuture && item.data.category) {
        categorySet.add(item.data.category);
      }
    });
    return Array.from(categorySet).sort();
  });

eleventyConfig.addCollection("monthlyGroupedPosts", function (collectionApi) {
  const posts = collectionApi.getFilteredByTag("post").filter(item => {
    const now = DateTime.now();
    const postDate = DateTime.fromJSDate(item.date);
    const isFuture = postDate > now;
    const isDraft = item.data.draft === true;
    item.data.eleventyExcludeFromSitemap = isDraft || isFuture;
    return !isDraft && !isFuture;
  });

  const grouped = {};

  posts.forEach(post => {
    const date = DateTime.fromJSDate(post.date).toFormat("MMMM yyyy"); // e.g., July 2025
    if (!grouped[date]) {
      grouped[date] = [];
    }
    grouped[date].push(post);
  });

  const sorted = {};
  Object.keys(grouped)
    .sort((a, b) => DateTime.fromFormat(b, "MMMM yyyy") - DateTime.fromFormat(a, "MMMM yyyy"))
    .forEach(month => {
      grouped[month].sort((a, b) => b.date - a.date);
      sorted[month] = grouped[month];
    });

  return sorted;
});

  // ------------------------------
  // 4. Global Data
  // ------------------------------
  eleventyConfig.addGlobalData("env", process.env.ELEVENTY_ENV || "development");

  // ------------------------------
  // 6. Passthrough Copy
  // ------------------------------
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.addPassthroughCopy({ "src/staging/robots.txt": "staging/robots.txt" });
  eleventyConfig.addPassthroughCopy("src/assets/js");


  // ------------------------------
  // 7. Sitemap Plugin
  // ------------------------------
  eleventyConfig.addPlugin(pluginSitemap, {
    sitemap: {
      hostname: "https://jeenbake.com",
      changefreq: "weekly",
      priority: 0.7
    }
  });


  // ------------------------------
  // 8. Return Configuration
  // ------------------------------
  return {
    pathPrefix: "/",
    dir: {
      input: "src",
      includes: "_includes",
      output: "_site",
      data: "_data"
    },
    templateFormats: ["njk", "md", "html", "txt"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
    dataTemplateEngine: "njk",
    passthroughFileCopy: true
  };
};
