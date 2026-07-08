/* global api, ui */
/**
 * Modulo Reportes (8): filtra y exporta gastos a PDF, Excel y CSV; impresion.
 * Incluye una vista previa: al aplicar el filtro se ve la tabla resultante y
 * los botones de exportacion usan exactamente esos mismos filtros.
 */
(function () {
  'use strict';

  function filtersQS() {
    const params = new URLSearchParams();
    const map = { rDesde: 'desde', rHasta: 'hasta', rTienda: 'tienda', rCat: 'categoria', rEstado: 'estado' };
    Object.entries(map).forEach(([id, key]) => {
      const el = document.getElementById(id);
      if (el && el.value) params.append(key, el.value);
    });
    return params;
  }

  async function download(format) {
    const params = filtersQS();
    params.append('format', format);
    try {
      const { blob, headers } = await api.raw('GET', `/reports/expenses?${params.toString()}`);
      const disposition = headers.get('Content-Disposition') || '';
      const match = disposition.match(/filename="?([^"]+)"?/);
      const filename = match ? match[1] : `gastos.${format}`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      ui.toast('success', `Reporte ${format.toUpperCase()} generado`);
    } catch (err) {
      ui.error(err);
    }
  }

  async function render() {
    const [cats, stores] = await Promise.all([api.get('/categories'), api.get('/stores')]);

    ui.view().innerHTML = `
      <div class="card p-4 no-print">
        <h5 class="mb-3"><i class="fa-solid fa-file-export me-2"></i>Reporte de gastos</h5>
        <div class="row g-3 mb-3">
          <div class="col-md-3"><label class="form-label">Desde</label><input type="date" class="form-control" id="rDesde"></div>
          <div class="col-md-3"><label class="form-label">Hasta</label><input type="date" class="form-control" id="rHasta"></div>
          <div class="col-md-2"><label class="form-label">Tienda</label><select class="form-select" id="rTienda"><option value="">Todas</option>${stores.map((s) => `<option>${ui.escape(s.nombre)}</option>`).join('')}</select></div>
          <div class="col-md-2"><label class="form-label">Categoria</label><select class="form-select" id="rCat"><option value="">Todas</option>${cats.map((c) => `<option>${ui.escape(c.nombre)}</option>`).join('')}</select></div>
          <div class="col-md-2"><label class="form-label">Estado</label><select class="form-select" id="rEstado"><option value="">Todos</option><option>Pendiente</option><option>Aprobado</option><option>Rechazado</option></select></div>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn btn-primary" id="btnAplicar"><i class="fa-solid fa-filter me-1"></i>Aplicar filtro</button>
          <button class="btn btn-outline-secondary" id="btnLimpiar"><i class="fa-solid fa-eraser me-1"></i>Limpiar</button>
          <div class="vr mx-1"></div>
          <button class="btn btn-danger" id="btnPdf"><i class="fa-solid fa-file-pdf me-1"></i>PDF</button>
          <button class="btn btn-success" id="btnExcel"><i class="fa-solid fa-file-excel me-1"></i>Excel</button>
          <button class="btn btn-secondary" id="btnCsv"><i class="fa-solid fa-file-csv me-1"></i>CSV</button>
          <button class="btn btn-outline-primary" id="btnPrint"><i class="fa-solid fa-print me-1"></i>Imprimir</button>
        </div>
      </div>

      <div class="card p-3 mt-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h6 class="mb-0" id="repTitulo">Vista previa</h6>
          <span class="text-muted-2" id="repResumen"></span>
        </div>
        <div class="table-responsive">
          <table class="table table-hover table-sm align-middle" id="tbl-report" style="width:100%">
            <thead><tr>
              <th>Fecha</th><th>Hora</th><th>Usuario</th><th>Tienda</th><th>Categoria</th><th>Monto</th><th>Estado</th>
            </tr></thead>
            <tbody id="repBody"></tbody>
          </table>
        </div>
      </div>`;

    async function aplicar() {
      const params = filtersQS();
      const qs = params.toString();
      try {
        const rows = await api.get(`/expenses${qs ? `?${qs}` : ''}`);
        const total = rows.reduce((a, r) => a + Number(r.monto || 0), 0);
        document.getElementById('repResumen').innerHTML =
          `${rows.length} gasto(s) — Total: <strong>${ui.money(total)}</strong>`;
        // Destruir la DataTable ANTES de reemplazar las filas (evita que restaure las viejas).
        ui.destroyDataTable('#tbl-report');
        document.getElementById('repBody').innerHTML = rows
          .map((r) => `<tr>
            <td>${ui.escape(r.fecha)}</td>
            <td>${ui.escape(r.hora)}</td>
            <td>${ui.escape(r.usuario)}</td>
            <td>${ui.escape(r.tienda)}</td>
            <td>${ui.escape(r.categoria)}</td>
            <td class="fw-semibold">${ui.money(r.monto)}</td>
            <td>${ui.badgeEstado(r.estado)}</td>
          </tr>`)
          .join('');
        ui.dataTable('#tbl-report', { order: [[0, 'desc']] });
      } catch (err) {
        ui.error(err);
      }
    }

    document.getElementById('btnAplicar').addEventListener('click', aplicar);
    document.getElementById('btnLimpiar').addEventListener('click', () => {
      ['rDesde', 'rHasta', 'rTienda', 'rCat', 'rEstado'].forEach((id) => {
        document.getElementById(id).value = '';
      });
      aplicar();
    });
    document.getElementById('btnPdf').addEventListener('click', () => download('pdf'));
    document.getElementById('btnExcel').addEventListener('click', () => download('excel'));
    document.getElementById('btnCsv').addEventListener('click', () => download('csv'));
    document.getElementById('btnPrint').addEventListener('click', () => window.print());

    // Carga inicial: muestra todos los gastos como vista previa.
    aplicar();
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).reports = render;
})();
