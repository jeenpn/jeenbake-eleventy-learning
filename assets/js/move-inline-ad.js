document.addEventListener("DOMContentLoaded", function () {
  const adBox = document.querySelector(".ad-box.inline-top");
  const blogContent = document.querySelector(".blog-post");

  if (!adBox || !blogContent) {
    console.warn("Ad or blog content missing");
    return;
  }

  // Try to find first suitable place to insert
  const firstTarget = blogContent.querySelector("h2, p");

  if (firstTarget) {
    blogContent.insertBefore(adBox, firstTarget.nextSibling);
    console.log("Ad moved after first heading/paragraph");
  } else {
    console.warn("No target (h2/p) found inside blog content.");
  }
});
