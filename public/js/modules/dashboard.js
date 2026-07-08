/* global api, ui, charts */
/**
 * Modulo Dashboard (7): totales, distribuciones y tendencias.
 */
(function () {
  'use strict';

  function statCard(label, value, icon, grad) {
    return `
      <div class="col-sm-6 col-xl-3">
        <div class="stat-card ${grad}">
          <i class="fa-solid ${icon} stat-icon"></i>
          <div class="stat-value">${value}</div>
          <div class="stat-label">${label}</div>
        </div>
      </div>`;
  }

  function chartCard(title, canvasId, height) {
    return `
      <div class="card p-3 h-100">
        <h6 class="mb-3">${title}</h6>
        <div style="position:relative;height:${height || 260}px"><canvas id="${canvasId}"></canvas></div>
      </div>`;
  }

  async function render() {
    const d = await api.get('/dashboard/summary');

    ui.view().innerHTML = `
      <div class="row g-3 mb-3">
        ${statCard('Hoy', ui.money(d.totals.diario), 'fa-calendar-day', 'bg-grad-1')}
        ${statCard('Esta semana', ui.money(d.totals.semanal), 'fa-calendar-week', 'bg-grad-2')}
        ${statCard('Este mes', ui.money(d.totals.mensual), 'fa-calendar', 'bg-grad-3')}
        ${statCard('Este ano', ui.money(d.totals.anual), 'fa-calendar-days', 'bg-grad-4')}
      </div>

      <div class="row g-3 mb-3">
        <div class="col-lg-8">${chartCard('Tendencia diaria (30 dias)', 'chTendDiaria')}</div>
        <div class="col-lg-4">${chartCard('Gasto por categoria', 'chCategoria')}</div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-lg-6">${chartCard('Tendencia mensual (12 meses)', 'chTendMensual')}</div>
        <div class="col-lg-6">${chartCard('Gasto por tienda', 'chTienda')}</div>
      </div>

      <div class="row g-3">
        <div class="col-lg-4">${chartCard('Top usuarios', 'chUsuario')}</div>
        <div class="col-lg-8">
          <div class="card p-3 h-100">
            <h6 class="mb-3">Resumen</h6>
            <ul class="list-group list-group-flush">
              <li class="list-group-item d-flex justify-content-between" style="background:transparent">
                <span>Total de registros</span><strong>${d.count}</strong></li>
              <li class="list-group-item d-flex justify-content-between" style="background:transparent">
                <span>Total general</span><strong>${ui.money(d.totals.general)}</strong></li>
              <li class="list-group-item d-flex justify-content-between" style="background:transparent">
                <span>Categorias con gasto</span><strong>${d.porCategoria.length}</strong></li>
              <li class="list-group-item d-flex justify-content-between" style="background:transparent">
                <span>Tiendas con gasto</span><strong>${d.porTienda.length}</strong></li>
            </ul>
          </div>
        </div>
      </div>`;

    const labelOf = (arr) => arr.map((x) => x.label);
    const valOf = (arr) => arr.map((x) => x.total);

    charts.line('chTendDiaria', labelOf(d.tendenciaDiaria), valOf(d.tendenciaDiaria), 'Gasto diario');
    charts.line('chTendMensual', labelOf(d.tendenciaMensual), valOf(d.tendenciaMensual), 'Gasto mensual');
    charts.doughnut('chCategoria', labelOf(d.porCategoria), valOf(d.porCategoria));
    charts.bar('chTienda', labelOf(d.porTienda), valOf(d.porTienda), 'Por tienda');
    charts.bar('chUsuario', labelOf(d.topUsuarios), valOf(d.topUsuarios), 'Top usuarios');
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).dashboard = render;
})();
