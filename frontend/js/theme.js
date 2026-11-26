/**
 * MediCaps HireReady - Dark / Light Theme Manager
 */

(function initTheme() {
  const savedTheme = localStorage.getItem('medicaps_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
})();

document.addEventListener('DOMContentLoaded', () => {
  const themeToggles = document.querySelectorAll('.theme-toggle');

  function updateIcons(currentTheme) {
    themeToggles.forEach(btn => {
      const icon = btn.querySelector('i');
      if (icon) {
        if (currentTheme === 'dark') {
          icon.className = 'fa-solid fa-sun';
          btn.title = 'Switch to Light Mode';
        } else {
          icon.className = 'fa-solid fa-moon';
          btn.title = 'Switch to Dark Mode';
        }
      }
    });
  }

  const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  updateIcons(currentTheme);

  themeToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const newTheme = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('medicaps_theme', newTheme);
      updateIcons(newTheme);
    });
  });

  // Mobile sidebar toggle handler
  const sidebarToggle = document.querySelector('.sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('mobile-open');
    });

    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 768 && !sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
        sidebar.classList.remove('mobile-open');
      }
    });
  }
});
