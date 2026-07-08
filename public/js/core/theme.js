/**
 * Gestion de tema claro/oscuro, persistido en localStorage.
 */
(function () {
  'use strict';

  const KEY = 'wz_theme';

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.querySelector('#themeToggle i');
    if (icon) {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
  }

  function current() {
    return localStorage.getItem(KEY) || 'light';
  }

  function set(theme) {
    localStorage.setItem(KEY, theme);
    apply(theme);
  }

  function toggle() {
    set(current() === 'dark' ? 'light' : 'dark');
  }

  function init(defaultTheme) {
    const theme = localStorage.getItem(KEY) || defaultTheme || 'light';
    apply(theme);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.addEventListener('click', toggle);
  }

  window.theme = { init, toggle, set, current };
})();
