/* global Chart */
/**
 * Envoltura ligera sobre Chart.js. Mantiene un registro de instancias para
 * destruirlas al re-renderizar y evitar fugas de memoria/canvas duplicados.
 */
(function () {
  'use strict';

  const registry = {};

  const PALETTE = [
    '#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#64748b',
  ];

  function destroy(id) {
    if (registry[id]) {
      registry[id].destroy();
      delete registry[id];
    }
  }

  function make(id, type, data, options) {
    const canvas = document.getElementById(id);
    if (!canvas) return null;
    destroy(id);
    registry[id] = new Chart(canvas.getContext('2d'), {
      type,
      data,
      options: Object.assign(
        {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
        },
        options || {}
      ),
    });
    return registry[id];
  }

  function bar(id, labels, values, label) {
    return make(
      id,
      'bar',
      {
        labels,
        datasets: [{ label: label || 'Total', data: values, backgroundColor: PALETTE[0] }],
      },
      { plugins: { legend: { display: false } } }
    );
  }

  function line(id, labels, values, label) {
    return make(id, 'line', {
      labels,
      datasets: [
        {
          label: label || 'Total',
          data: values,
          borderColor: PALETTE[0],
          backgroundColor: 'rgba(79,70,229,0.15)',
          fill: true,
          tension: 0.3,
        },
      ],
    });
  }

  function doughnut(id, labels, values) {
    return make(id, 'doughnut', {
      labels,
      datasets: [{ data: values, backgroundColor: PALETTE }],
    });
  }

  window.charts = { bar, line, doughnut, destroy, PALETTE };
})();
