document.addEventListener('DOMContentLoaded', function() {
  const navbar = document.querySelector('.navbar');
  let lastScroll = 0;
  const navbarHeight = navbar.offsetHeight;
  
  // Set initial body padding
  document.body.style.paddingTop = `${navbarHeight}px`;

  // Add slight delay before applying scroll behavior
  setTimeout(() => {
    window.addEventListener('scroll', function() {
      const currentScroll = window.pageYOffset;
      
      // At very top of page - always show navbar
      if (currentScroll <= 0) {
        navbar.style.transform = 'translateY(0)';
        return;
      }
      
      // Scrolling DOWN - hide navbar
      if (currentScroll > lastScroll && currentScroll > navbarHeight) {
        navbar.style.transform = `translateY(-${navbarHeight}px)`;
      } 
      // Scrolling UP - show navbar
      else if (currentScroll < lastScroll) {
        navbar.style.transform = 'translateY(0)';
      }
      
      lastScroll = currentScroll;
    });
  }, 500); // 500ms delay to prevent initial flicker
});