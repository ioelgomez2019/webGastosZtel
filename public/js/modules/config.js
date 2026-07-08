/* global api, ui, theme */
/** Modulo Configuracion (10): ajustes generales del sistema (admin). */
(function () {
  'use strict';

  async function render() {
    const cfg = await api.get('/config');

    ui.view().innerHTML = `
      <div class="card p-4" style="max-width:640px">
        <h5 class="mb-3"><i class="fa-solid fa-gear me-2"></i>Configuracion general</h5>
        <form id="cfgForm">
          <div class="mb-3">
            <label class="form-label">Nombre de la empresa</label>
            <input class="form-control" name="nombreEmpresa" value="${ui.escape(cfg.nombreEmpresa)}" required>
          </div>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Moneda (codigo)</label>
              <input class="form-control" name="moneda" value="${ui.escape(cfg.moneda)}">
            </div>
            <div class="col-md-3 mb-3">
              <label class="form-label">Simbolo</label>
              <input class="form-control" name="simboloMoneda" value="${ui.escape(cfg.simboloMoneda)}">
            </div>
            <div class="col-md-3 mb-3">
              <label class="form-label">Decimales</label>
              <input type="number" class="form-control" name="decimales" value="${ui.escape(cfg.decimales != null ? cfg.decimales : 0)}" min="0" max="4">
            </div>
          </div>
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Tema por defecto</label>
              <select class="form-select" name="temaPorDefecto">
                <option value="light" ${cfg.temaPorDefecto === 'light' ? 'selected' : ''}>Claro</option>
                <option value="dark" ${cfg.temaPorDefecto === 'dark' ? 'selected' : ''}>Oscuro</option>
              </select>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Items por pagina</label>
              <input type="number" class="form-control" name="itemsPorPagina" value="${ui.escape(cfg.itemsPorPagina)}" min="5" max="100">
            </div>
          </div>
          <button type="submit" class="btn btn-primary"><i class="fa-solid fa-floppy-disk me-1"></i>Guardar</button>
        </form>
      </div>`;

    document.getElementById('cfgForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      payload.itemsPorPagina = Number(payload.itemsPorPagina);
      payload.decimales = Number(payload.decimales);
      try {
        const updated = await api.put('/config', payload);
        ui.setConfig(updated);
        window.wzConfig = updated;
        document.getElementById('brandName').textContent = updated.nombreEmpresa;
        theme.set(updated.temaPorDefecto);
        ui.toast('success', 'Configuracion guardada');
      } catch (err) {
        ui.error(err);
      }
    });
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).config = render;
})();
