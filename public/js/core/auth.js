/**
 * Utilidades de sesion del lado del cliente.
 */
(function () {
  'use strict';

  function currentUser() {
    try {
      return JSON.parse(localStorage.getItem('wz_user') || 'null');
    } catch (_) {
      return null;
    }
  }

  function isAdmin() {
    const u = currentUser();
    return u && u.rol === 'Administrador';
  }

  function requireAuth() {
    if (!localStorage.getItem('wz_token')) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  }

  async function logout() {
    try {
      await window.api.post('/auth/logout');
    } catch (_) { /* ignore */ }
    window.api.clearSession();
    window.location.href = '/login.html';
  }

  window.auth = { currentUser, isAdmin, requireAuth, logout };
})();
