/* global auth */
/**
 * Router por hash. Define el menu (con restricciones por rol) y despacha a la
 * vista correspondiente registrada en window.WZ_VIEWS por cada modulo.
 */
(function () {
  'use strict';

  // Definicion del menu. `admin: true` => solo administradores.
  const MENU = [
    { section: 'Principal' },
    { key: 'dashboard', title: 'Dashboard', icon: 'fa-gauge-high' },
    { key: 'expenses', title: 'Registro de Gastos', icon: 'fa-receipt' },
    { key: 'reports', title: 'Reportes', icon: 'fa-file-export' },

    { section: 'Administracion', admin: true },
    { key: 'users', title: 'Usuarios', icon: 'fa-users', admin: true },
    { key: 'roles', title: 'Roles', icon: 'fa-user-shield', admin: true },
    { key: 'categories', title: 'Categorias', icon: 'fa-tags', admin: true },
    { key: 'stores', title: 'Tiendas', icon: 'fa-store', admin: true },

    { section: 'Sistema', admin: true },
    { key: 'audit', title: 'Auditoria', icon: 'fa-clipboard-list', admin: true },
    { key: 'logs', title: 'Logs', icon: 'fa-list', admin: true },
    { key: 'config', title: 'Configuracion', icon: 'fa-gear', admin: true },
    { key: 'backup', title: 'Backup', icon: 'fa-database', admin: true },
  ];

  function allowed(item) {
    return !item.admin || auth.isAdmin();
  }

  function buildSidebar() {
    const nav = document.getElementById('sidebarNav');
    nav.innerHTML = MENU.filter(allowed)
      .map((item) => {
        if (item.section) {
          return `<li class="sidebar-section">${item.section}</li>`;
        }
        return `<li><a href="#${item.key}" data-key="${item.key}">
          <i class="fa-solid ${item.icon}"></i> <span>${item.title}</span></a></li>`;
      })
      .join('');
  }

  function setActive(key) {
    document.querySelectorAll('#sidebarNav a').forEach((a) => {
      a.classList.toggle('active', a.dataset.key === key);
    });
    const item = MENU.find((m) => m.key === key);
    if (item) window.ui.setTitle(item.title);
  }

  async function navigate() {
    const key = (window.location.hash || '#dashboard').slice(1);
    const item = MENU.find((m) => m.key === key && !m.section);

    if (!item || !allowed(item)) {
      window.location.hash = 'dashboard';
      return;
    }

    setActive(key);
    // Cierra el sidebar en movil.
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').classList.remove('show');

    const view = (window.WZ_VIEWS || {})[key];
    if (typeof view === 'function') {
      window.ui.loading();
      try {
        await view();
      } catch (err) {
        window.ui.error(err);
      }
    } else {
      window.ui.view().innerHTML = `<div class="alert alert-warning">Modulo "${key}" no disponible.</div>`;
    }
  }

  function start() {
    buildSidebar();
    window.addEventListener('hashchange', navigate);
    if (!window.location.hash) window.location.hash = 'dashboard';
    navigate();
  }

  window.router = { start, buildSidebar, MENU };
})();
