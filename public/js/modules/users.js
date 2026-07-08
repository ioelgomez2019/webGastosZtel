/* global buildCrud, api, ui, auth */
(function () {
  'use strict';

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).users = buildCrud({
    key: 'users',
    title: 'Usuario',
    endpoint: '/users',
    canWrite: auth.isAdmin(),
    columns: [
      { label: 'Usuario', field: 'username' },
      { label: 'Nombre', field: 'nombre' },
      { label: 'Correo', field: 'email' },
      { label: 'Rol', render: (r) => `<span class="badge bg-primary">${ui.escape(r.rol)}</span>` },
      { label: 'Tienda', render: (r) => ui.escape(r.tienda || '-') },
      {
        label: 'Estado',
        render: (r) =>
          r.activo
            ? '<span class="badge bg-success">Activo</span>'
            : '<span class="badge bg-secondary">Inactivo</span>',
      },
    ],
    // fields es async: carga roles y tiendas para los selects.
    fields: async (row) => {
      const [roles, stores] = await Promise.all([api.get('/roles'), api.get('/stores')]);
      const roleOpts = roles.map((r) => r.nombre);
      const storeOpts = [{ value: '', label: '— Ninguna —' }].concat(
        stores.map((s) => ({ value: s.nombre, label: s.nombre }))
      );
      return [
        { name: 'username', label: 'Usuario', required: true, col: 6, value: row && row.username },
        { name: 'nombre', label: 'Nombre completo', required: true, col: 6, value: row && row.nombre },
        { name: 'email', label: 'Correo', type: 'email', col: 6, value: row && row.email },
        {
          name: 'password',
          label: row ? 'Nueva contrasena (opcional)' : 'Contrasena',
          type: 'password',
          required: !row,
          col: 6,
        },
        {
          name: 'rol',
          label: 'Rol',
          type: 'select',
          required: true,
          col: 6,
          options: roleOpts,
          value: row && row.rol,
        },
        {
          name: 'tienda',
          label: 'Tienda',
          type: 'select',
          col: 6,
          options: storeOpts,
          value: row && row.tienda,
        },
        { name: 'activo', label: 'Activo', type: 'checkbox', value: row ? row.activo : true },
      ];
    },
    toPayload: (v) => {
      const payload = {
        username: v.username,
        nombre: v.nombre,
        email: v.email,
        rol: v.rol,
        tienda: v.tienda || null,
        activo: v.activo,
      };
      if (v.password) payload.password = v.password;
      return payload;
    },
  });
})();
