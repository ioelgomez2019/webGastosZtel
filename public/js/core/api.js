/* global Swal */
/**
 * Cliente HTTP central. Adjunta el JWT, maneja 401 (sesion expirada) e
 * intenta refrescar el token una vez antes de cerrar sesion.
 */
(function () {
  'use strict';

  const TOKEN_KEY = 'wz_token';
  const REFRESH_KEY = 'wz_refresh';

  // La sesion puede vivir en localStorage ("Recordarme") o sessionStorage
  // (se borra al cerrar el navegador). Buscamos en ambos.
  function activeStore() {
    return localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  }

  function getRefresh() {
    return localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY);
  }

  function clearSession() {
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem(TOKEN_KEY);
      s.removeItem(REFRESH_KEY);
      s.removeItem('wz_user');
    });
  }

  async function tryRefresh() {
    const refreshToken = getRefresh();
    if (!refreshToken) return false;
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        activeStore().setItem(TOKEN_KEY, data.data.accessToken);
        return true;
      }
    } catch (_) { /* ignore */ }
    return false;
  }

  async function request(method, url, body, isRetry) {
    const opts = { method, headers: {} };
    const token = getToken();
    if (token) opts.headers.Authorization = `Bearer ${token}`;

    if (body instanceof FormData) {
      opts.body = body; // el navegador fija el Content-Type con boundary
    } else if (body !== undefined && body !== null) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }

    const res = await fetch(`/api${url}`, opts);

    // Descargas (blob) para reportes/backup.
    const contentType = res.headers.get('Content-Type') || '';
    if (res.ok && !contentType.includes('application/json')) {
      return { blob: await res.blob(), headers: res.headers };
    }

    let data = {};
    try { data = await res.json(); } catch (_) { /* respuesta vacia */ }

    if (res.status === 401 && !isRetry) {
      const refreshed = await tryRefresh();
      if (refreshed) return request(method, url, body, true);
      clearSession();
      window.location.href = '/login.html';
      throw new Error('Sesion expirada');
    }

    if (!res.ok || data.success === false) {
      const message = data.message || `Error ${res.status}`;
      const err = new Error(message);
      err.details = data.details;
      err.status = res.status;
      throw err;
    }
    return data.data;
  }

  window.api = {
    get: (url) => request('GET', url),
    post: (url, body) => request('POST', url, body),
    put: (url, body) => request('PUT', url, body),
    del: (url) => request('DELETE', url),
    raw: request,
    clearSession,
  };
})();
