/* global api, ui */
/**
 * Modulo Reportes (8): exporta gastos a PDF, Excel y CSV; impresion directa.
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
      <div class="card p-4">
        <h5 class="mb-3"><i class="fa-solid fa-file-export me-2"></i>Generar reporte de gastos</h5>
        <div class="row g-3 mb-4">
          <div class="col-md-3"><label class="form-label">Desde</label><input type="date" class="form-control" id="rDesde"></div>
          <div class="col-md-3"><label class="form-label">Hasta</label><input type="date" class="form-control" id="rHasta"></div>
          <div class="col-md-2"><label class="form-label">Tienda</label><select class="form-select" id="rTienda"><option value="">Todas</option>${stores.map((s) => `<option>${ui.escape(s.nombre)}</option>`).join('')}</select></div>
          <div class="col-md-2"><label class="form-label">Categoria</label><select class="form-select" id="rCat"><option value="">Todas</option>${cats.map((c) => `<option>${ui.escape(c.nombre)}</option>`).join('')}</select></div>
          <div class="col-md-2"><label class="form-label">Estado</label><select class="form-select" id="rEstado"><option value="">Todos</option><option>Pendiente</option><option>Aprobado</option><option>Rechazado</option></select></div>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button class="btn btn-danger" id="btnPdf"><i class="fa-solid fa-file-pdf me-1"></i>PDF</button>
          <button class="btn btn-success" id="btnExcel"><i class="fa-solid fa-file-excel me-1"></i>Excel</button>
          <button class="btn btn-secondary" id="btnCsv"><i class="fa-solid fa-file-csv me-1"></i>CSV</button>
          <button class="btn btn-outline-primary" id="btnPrint"><i class="fa-solid fa-print me-1"></i>Imprimir</button>
        </div>
      </div>

      <div class="card p-3 mt-3 d-none" id="printArea"></div>`;

    document.getElementById('btnPdf').addEventListener('click', () => download('pdf'));
    document.getElementById('btnExcel').addEventListener('click', () => download('excel'));
    document.getElementById('btnCsv').addEventListener('click', () => download('csv'));

    document.getElementById('btnPrint').addEventListener('click', async () => {
      const params = filtersQS();
      const qs = params.toString();
      try {
        const rows = await api.get(`/expenses${qs ? `?${qs}` : ''}`);
        const total = rows.reduce((a, r) => a + Number(r.monto || 0), 0);
        const area = document.getElementById('printArea');
        area.classList.remove('d-none');
        area.innerHTML = `
          <h5>${ui.escape(window.wzConfig ? window.wzConfig.nombreEmpresa : 'WebGastosZtel')} — Reporte de Gastos</h5>
          <p class="text-muted-2">Generado: ${new Date().toLocaleString()}</p>
          <table class="table table-sm table-bordered">
            <thead><tr><th>Fecha</th><th>Usuario</th><th>Tienda</th><th>Categoria</th><th>Monto</th><th>Estado</th></tr></thead>
            <tbody>${rows.map((r) => `<tr><td>${ui.escape(r.fecha)}</td><td>${ui.escape(r.usuario)}</td><td>${ui.escape(r.tienda)}</td><td>${ui.escape(r.categoria)}</td><td>${ui.money(r.monto)}</td><td>${ui.escape(r.estado)}</td></tr>`).join('')}</tbody>
            <tfoot><tr><th colspan="4" class="text-end">TOTAL</th><th>${ui.money(total)}</th><th></th></tr></tfoot>
          </table>`;
        window.print();
      } catch (err) {
        ui.error(err);
      }
    });
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).reports = render;
})();
