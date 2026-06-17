document.addEventListener("DOMContentLoaded", function () {
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.querySelector(".nav-menu");

  let closeTimer;

  function startAutoCloseTimer() {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      navMenu.classList.remove("open");
    }, 10000); // 10 seconds
  }

  // Toggle menu on hamburger click
  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("open");

    // Only run auto-close on tablet/mobile widths
    if (window.innerWidth <= 1024 && navMenu.classList.contains("open")) {
      startAutoCloseTimer();
    } else {
      clearTimeout(closeTimer);
    }
  });

  // Close menu when clicking any menu item
  navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      clearTimeout(closeTimer);
    });
  });

  // Also close menu if window is resized to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
      navMenu.classList.remove("open");
      clearTimeout(closeTimer);
    }
  });
});
