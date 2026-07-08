/* global buildCrud, ui, auth */
(function () {
  'use strict';
  (window.WZ_VIEWS = window.WZ_VIEWS || {}).categories = buildCrud({
    key: 'categories',
    title: 'Categoria',
    endpoint: '/categories',
    canWrite: auth.isAdmin(),
    columns: [
      { label: 'Nombre', field: 'nombre' },
      { label: 'Descripcion', field: 'descripcion' },
      {
        label: 'Estado',
        render: (r) =>
          r.activo
            ? '<span class="badge bg-success">Activa</span>'
            : '<span class="badge bg-secondary">Inactiva</span>',
      },
    ],
    fields: (row) => [
      { name: 'nombre', label: 'Nombre', required: true, value: row && row.nombre },
      { name: 'descripcion', label: 'Descripcion', type: 'textarea', value: row && row.descripcion },
      { name: 'activo', label: 'Activa', type: 'checkbox', value: row ? row.activo : true },
    ],
  });
})();
