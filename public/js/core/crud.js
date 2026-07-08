/* global ui, api */
/**
 * Constructor generico de vistas CRUD (lista + alta/edicion/baja) para
 * catalogos y entidades simples. Reduce la duplicacion entre modulos.
 *
 * config = {
 *   key, title, endpoint,
 *   columns: [{ label, field, render?(row) }],
 *   fields(row?) => [ campos para formModal ],
 *   toPayload(values) => objeto a enviar,
 *   canWrite: boolean
 * }
 */
(function () {
  'use strict';

  function buildCrud(config) {
    return async function render() {
      const rows = await api.get(config.endpoint);

      const thead = config.columns.map((c) => `<th>${ui.escape(c.label)}</th>`).join('');
      const actionsHead = config.canWrite ? '<th class="text-end">Acciones</th>' : '';

      const bodyRows = rows
        .map((row) => {
          const tds = config.columns
            .map((c) => `<td>${c.render ? c.render(row) : ui.escape(row[c.field])}</td>`)
            .join('');
          const actions = config.canWrite
            ? `<td class="text-end no-print">
                 <button class="btn btn-sm btn-outline-primary me-1 act-edit" data-id="${row.id}"><i class="fa-solid fa-pen"></i></button>
                 <button class="btn btn-sm btn-outline-danger act-del" data-id="${row.id}"><i class="fa-solid fa-trash"></i></button>
               </td>`
            : '';
          return `<tr>${tds}${actions}</tr>`;
        })
        .join('');

      ui.view().innerHTML = `
        <div class="d-flex justify-content-between align-items-center mb-3">
          <div class="text-muted-2"><i class="fa-solid fa-circle-info me-1"></i>${rows.length} registro(s)</div>
          ${config.canWrite ? '<button class="btn btn-primary" id="btnNew"><i class="fa-solid fa-plus me-1"></i>Nuevo</button>' : ''}
        </div>
        <div class="card p-3">
          <div class="table-responsive">
            <table class="table table-hover align-middle" id="tbl-${config.key}" style="width:100%">
              <thead><tr>${thead}${actionsHead}</tr></thead>
              <tbody>${bodyRows}</tbody>
            </table>
          </div>
        </div>`;

      ui.dataTable(`#tbl-${config.key}`);

      const byId = (id) => rows.find((r) => String(r.id) === String(id));

      async function openForm(existing) {
        const values = await ui.formModal({
          title: existing ? `Editar ${config.title}` : `Nuevo ${config.title}`,
          fields: await config.fields(existing),
          submitText: existing ? 'Actualizar' : 'Crear',
        });
        if (!values) return;
        const payload = config.toPayload ? config.toPayload(values) : values;
        try {
          if (existing) {
            await api.put(`${config.endpoint}/${existing.id}`, payload);
            ui.toast('success', 'Actualizado correctamente');
          } else {
            await api.post(config.endpoint, payload);
            ui.toast('success', 'Creado correctamente');
          }
          render();
        } catch (err) {
          ui.error(err);
        }
      }

      if (config.canWrite) {
        const newBtn = document.getElementById('btnNew');
        if (newBtn) newBtn.addEventListener('click', () => openForm(null));

        ui.view().querySelectorAll('.act-edit').forEach((b) =>
          b.addEventListener('click', () => openForm(byId(b.dataset.id)))
        );
        ui.view().querySelectorAll('.act-del').forEach((b) =>
          b.addEventListener('click', async () => {
            if (!(await ui.confirmDelete(`Eliminar este ${config.title.toLowerCase()}?`))) return;
            try {
              await api.del(`${config.endpoint}/${b.dataset.id}`);
              ui.toast('success', 'Eliminado');
              render();
            } catch (err) {
              ui.error(err);
            }
          })
        );
      }
    };
  }

  window.buildCrud = buildCrud;
})();
