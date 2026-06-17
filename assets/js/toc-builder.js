console.log("✅ TOC Builder loaded");

document.addEventListener("DOMContentLoaded", function () {
  const tocList = document.getElementById("toc-list");
  const article = document.querySelector(".blog-post");

  if (!tocList || !article) {
    console.warn("TOC list or article not found.");
    return;
  }

  const headings = article.querySelectorAll("h2, h3");
  if (!headings.length) {
    console.warn("No headings found inside blog post.");
    return;
  }

  headings.forEach((heading, index) => {
    const tagName = heading.tagName.toLowerCase();
    let slug = heading.id;

    // If heading doesn't have an id, generate one
    if (!slug) {
      slug = heading.textContent
        .toLowerCase()
        .replace(/[^\w]+/g, "-")
        .replace(/(^-|-$)/g, "");
      heading.id = slug;
    }

    const li = document.createElement("li");
    li.className = tagName === "h3" ? "toc-subitem" : "toc-item";

    const link = document.createElement("a");
    link.href = `#${slug}`;
    link.textContent = heading.textContent;

    li.appendChild(link);
    tocList.appendChild(li);
  });

  console.log("🟢 TOC generated with", headings.length, "items");
});
