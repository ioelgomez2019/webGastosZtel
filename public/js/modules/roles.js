/* global buildCrud, ui, auth */
(function () {
  'use strict';
  (window.WZ_VIEWS = window.WZ_VIEWS || {}).roles = buildCrud({
    key: 'roles',
    title: 'Rol',
    endpoint: '/roles',
    canWrite: auth.isAdmin(),
    columns: [
      {
        label: 'Nombre',
        render: (r) =>
          `${ui.escape(r.nombre)} ${r.sistema ? '<span class="badge bg-info text-dark ms-1">sistema</span>' : ''}`,
      },
      { label: 'Descripcion', field: 'descripcion' },
    ],
    fields: (row) => [
      { name: 'nombre', label: 'Nombre del rol', required: true, value: row && row.nombre },
      { name: 'descripcion', label: 'Descripcion', type: 'textarea', value: row && row.descripcion },
    ],
  });
})();
