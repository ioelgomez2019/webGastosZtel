/* global auth, theme, router, ui */
/**
 * Arranque de la SPA: valida sesion, carga config y usuario, inicializa tema,
 * construye el menu y activa el router.
 */
(async function () {
  'use strict';

  if (!auth.requireAuth()) return;

  const user = auth.currentUser();
  document.getElementById('navUserName').textContent = user ? user.nombre : 'Usuario';
  document.getElementById('navUserRole').textContent = user ? user.rol : '';

  // Carga configuracion (moneda, tema por defecto, nombre empresa).
  let cfg = { simboloMoneda: 'S/', temaPorDefecto: 'light', nombreEmpresa: 'WebGastosZtel' };
  try {
    cfg = await window.api.get('/config');
  } catch (_) { /* usa defaults */ }
  ui.setConfig(cfg);
  document.getElementById('brandName').textContent = cfg.nombreEmpresa || 'WebGastosZtel';
  window.wzConfig = cfg;

  theme.init(cfg.temaPorDefecto);

  // Logout (dos botones).
  ['logoutBtn', 'logoutBtn2'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', (e) => { e.preventDefault(); auth.logout(); });
  });

  // Sidebar movil.
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  document.getElementById('sidebarToggle').addEventListener('click', () => {
    sidebar.classList.toggle('open');
    backdrop.classList.toggle('show');
  });
  backdrop.addEventListener('click', () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('show');
  });

  router.start();
})();
