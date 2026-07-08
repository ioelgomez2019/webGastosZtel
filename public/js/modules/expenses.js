/* global api, ui, auth */
/**
 * Modulo Registro de Gastos (6).
 * Lista con filtros, alta/edicion con comprobante (multipart) y baja.
 * La visibilidad por propiedad la aplica el backend.
 */
(function () {
  'use strict';

  const EST = ['Pendiente', 'Aprobado', 'Rechazado'];

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  async function loadCatalogs() {
    const [cats, stores] = await Promise.all([api.get('/categories'), api.get('/stores')]);
    return {
      categorias: cats.filter((c) => c.activo !== false).map((c) => c.nombre),
      tiendas: stores.filter((s) => s.activo !== false).map((s) => s.nombre),
    };
  }

  async function openForm(existing, catalogs) {
    const isAdmin = auth.isAdmin();
    const user = auth.currentUser();
    const userTienda = user && user.tienda ? user.tienda : null;
    // Un usuario no-admin asignado a una tienda queda bloqueado a esa tienda.
    const lockTienda = !isAdmin && !!userTienda;

    const fields = [
      { name: 'fecha', label: 'Fecha', type: 'date', required: true, col: 6, value: (existing && existing.fecha) || today() },
    ];

    // Campo Tienda: bloqueado (preseleccionado) para usuarios con tienda asignada;
    // libre para el administrador o usuarios sin tienda.
    if (lockTienda) {
      fields.push({
        name: 'tienda',
        label: 'Tienda (asignada)',
        type: 'select',
        col: 6,
        options: [userTienda],
        value: userTienda,
        disabled: true,
        help: 'Tu tienda asignada. Solo el administrador puede cambiarla.',
      });
    } else {
      fields.push({
        name: 'tienda',
        label: 'Tienda',
        type: 'select',
        required: true,
        col: 6,
        options: catalogs.tiendas,
        value: (existing && existing.tienda) || userTienda || '',
      });
    }

    fields.push(
      { name: 'categoria', label: 'Categoria', type: 'select', required: true, col: 6, options: catalogs.categorias, value: existing && existing.categoria },
      { name: 'monto', label: 'Monto', type: 'number', required: true, step: '1', min: '0', col: 6, value: existing && existing.monto }
    );
    if (isAdmin) {
      fields.push({ name: 'estado', label: 'Estado', type: 'select', col: 6, options: EST, value: (existing && existing.estado) || 'Pendiente' });
    }
    fields.push({ name: 'descripcion', label: 'Descripcion', type: 'textarea', col: 12, value: existing && existing.descripcion });

    const values = await ui.formModal({
      title: existing ? 'Editar gasto' : 'Nuevo gasto',
      submitText: existing ? 'Actualizar' : 'Registrar',
      fields,
    });
    if (!values) return false;

    // La tienda bloqueada no viaja en el formulario: la forzamos aqui.
    const tiendaFinal = lockTienda ? userTienda : values.tienda;

    const payload = {
      fecha: values.fecha,
      tienda: tiendaFinal,
      categoria: values.categoria,
      monto: values.monto,
      descripcion: values.descripcion || '',
    };
    if (isAdmin && values.estado) payload.estado = values.estado;
    // La hora se asigna automaticamente en el servidor. Observacion y
    // comprobante estan ocultos por ahora.

    if (existing) {
      await api.put(`/expenses/${existing.id}`, payload);
      ui.toast('success', 'Gasto actualizado');
    } else {
      await api.post('/expenses', payload);
      ui.toast('success', 'Gasto registrado');
    }
    return true;
  }

  async function render() {
    const catalogs = await loadCatalogs();

    ui.view().innerHTML = `
      <div class="card p-3 mb-3 no-print">
        <div class="row g-2 align-items-end">
          <div class="col-md-2"><label class="form-label small">Desde</label><input type="date" class="form-control form-control-sm" id="fDesde"></div>
          <div class="col-md-2"><label class="form-label small">Hasta</label><input type="date" class="form-control form-control-sm" id="fHasta"></div>
          <div class="col-md-2"><label class="form-label small">Tienda</label><select class="form-select form-select-sm" id="fTienda"><option value="">Todas</option>${catalogs.tiendas.map((t) => `<option>${ui.escape(t)}</option>`).join('')}</select></div>
          <div class="col-md-2"><label class="form-label small">Categoria</label><select class="form-select form-select-sm" id="fCat"><option value="">Todas</option>${catalogs.categorias.map((c) => `<option>${ui.escape(c)}</option>`).join('')}</select></div>
          <div class="col-md-2"><label class="form-label small">Estado</label><select class="form-select form-select-sm" id="fEstado"><option value="">Todos</option>${EST.map((e) => `<option>${e}</option>`).join('')}</select></div>
          <div class="col-md-2 d-grid"><button class="btn btn-sm btn-primary" id="btnFiltrar"><i class="fa-solid fa-filter me-1"></i>Filtrar</button></div>
        </div>
      </div>

      <div class="d-flex justify-content-between align-items-center mb-3">
        <div class="text-muted-2" id="totalInfo"></div>
        <button class="btn btn-primary" id="btnNew"><i class="fa-solid fa-plus me-1"></i>Registrar gasto</button>
      </div>

      <div class="card p-3">
        <div class="table-responsive">
          <table class="table table-hover align-middle" id="tbl-expenses" style="width:100%">
            <thead><tr>
              <th>Fecha</th><th>Hora</th><th>Usuario</th><th>Tienda</th><th>Categoria</th>
              <th>Monto</th><th>Estado</th><th class="text-end no-print">Acciones</th>
            </tr></thead>
            <tbody id="expBody"></tbody>
          </table>
        </div>
      </div>`;

    async function load() {
      const params = new URLSearchParams();
      const map = { fDesde: 'desde', fHasta: 'hasta', fTienda: 'tienda', fCat: 'categoria', fEstado: 'estado' };
      Object.entries(map).forEach(([id, key]) => {
        const v = document.getElementById(id).value;
        if (v) params.append(key, v);
      });
      const qs = params.toString();
      const rows = await api.get(`/expenses${qs ? `?${qs}` : ''}`);

      const total = rows.reduce((a, r) => a + Number(r.monto || 0), 0);
      document.getElementById('totalInfo').innerHTML =
        `<i class="fa-solid fa-receipt me-1"></i>${rows.length} gasto(s) — Total: <strong>${ui.money(total)}</strong>`;

      // Destruir la DataTable ANTES de reemplazar las filas (evita que restaure las viejas).
      ui.destroyDataTable('#tbl-expenses');
      document.getElementById('expBody').innerHTML = rows
        .map((r) => {
          return `<tr>
            <td>${ui.escape(r.fecha)}</td>
            <td>${ui.escape(r.hora)}</td>
            <td>${ui.escape(r.usuario)}</td>
            <td>${ui.escape(r.tienda)}</td>
            <td>${ui.escape(r.categoria)}</td>
            <td class="fw-semibold">${ui.money(r.monto)}</td>
            <td>${ui.badgeEstado(r.estado)}</td>
            <td class="text-end no-print">
              <button class="btn btn-sm btn-outline-primary me-1 exp-edit" data-id="${r.id}"><i class="fa-solid fa-pen"></i></button>
              <button class="btn btn-sm btn-outline-danger exp-del" data-id="${r.id}"><i class="fa-solid fa-trash"></i></button>
            </td></tr>`;
        })
        .join('');

      ui.dataTable('#tbl-expenses', { order: [[0, 'desc']] });

      const byId = (id) => rows.find((x) => String(x.id) === String(id));
      ui.view().querySelectorAll('.exp-edit').forEach((b) =>
        b.addEventListener('click', async () => {
          try {
            if (await openForm(byId(b.dataset.id), catalogs)) load();
          } catch (err) { ui.error(err); }
        })
      );
      ui.view().querySelectorAll('.exp-del').forEach((b) =>
        b.addEventListener('click', async () => {
          if (!(await ui.confirmDelete('Eliminar este gasto?'))) return;
          try {
            await api.del(`/expenses/${b.dataset.id}`);
            ui.toast('success', 'Gasto eliminado');
            load();
          } catch (err) { ui.error(err); }
        })
      );
    }

    document.getElementById('btnFiltrar').addEventListener('click', load);
    document.getElementById('btnNew').addEventListener('click', async () => {
      try {
        if (await openForm(null, catalogs)) load();
      } catch (err) { ui.error(err); }
    });

    load();
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).expenses = render;
})();
