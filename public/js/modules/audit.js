/* global api, ui */
/** Modulo Auditoria (9): registro de operaciones (solo lectura, admin). */
(function () {
  'use strict';

  const actionBadge = {
    CREATE: 'success',
    UPDATE: 'primary',
    DELETE: 'danger',
    LOGIN: 'info text-dark',
    LOGOUT: 'secondary',
  };

  async function render() {
    const rows = await api.get('/audit');

    ui.view().innerHTML = `
      <div class="card p-3">
        <div class="table-responsive">
          <table class="table table-hover align-middle" id="tbl-audit" style="width:100%">
            <thead><tr>
              <th>Fecha/Hora</th><th>Usuario</th><th>Accion</th><th>Modulo</th><th>Descripcion</th>
            </tr></thead>
            <tbody>${rows
              .map(
                (r) => `<tr>
                  <td>${new Date(r.timestamp).toLocaleString()}</td>
                  <td>${ui.escape(r.actorUsername)}</td>
                  <td><span class="badge bg-${actionBadge[r.action] || 'secondary'}">${ui.escape(r.action)}</span></td>
                  <td>${ui.escape(r.module)}</td>
                  <td>${ui.escape(r.description)}</td>
                </tr>`
              )
              .join('')}</tbody>
          </table>
        </div>
      </div>`;

    ui.dataTable('#tbl-audit', { order: [[0, 'desc']] });
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).audit = render;
})();
