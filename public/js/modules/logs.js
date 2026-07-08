/* global api, ui */
/** Modulo Logs (11): registros del sistema (solo lectura, admin). */
(function () {
  'use strict';

  const levelBadge = { info: 'info text-dark', warn: 'warning text-dark', error: 'danger' };

  async function render() {
    const rows = await api.get('/logs');

    ui.view().innerHTML = `
      <div class="card p-3">
        <div class="table-responsive">
          <table class="table table-hover align-middle" id="tbl-logs" style="width:100%">
            <thead><tr><th>Fecha/Hora</th><th>Nivel</th><th>Mensaje</th></tr></thead>
            <tbody>${rows
              .map(
                (r) => `<tr>
                  <td>${new Date(r.timestamp).toLocaleString()}</td>
                  <td><span class="badge bg-${levelBadge[r.level] || 'secondary'}">${ui.escape(r.level)}</span></td>
                  <td>${ui.escape(r.message)}</td>
                </tr>`
              )
              .join('')}</tbody>
          </table>
        </div>
      </div>`;

    ui.dataTable('#tbl-logs', { order: [[0, 'desc']] });
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).logs = render;
})();
