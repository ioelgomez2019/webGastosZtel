/* global Swal, bootstrap, $ */
/**
 * Helpers de interfaz reutilizables: formato, notificaciones, tablas y
 * formularios en modal. Mantiene los modulos concisos (DRY).
 */
(function () {
  'use strict';

  const state = { config: { simboloMoneda: '$', moneda: 'CLP', locale: 'es-CL', decimales: 0 } };

  function setConfig(cfg) {
    if (cfg) state.config = Object.assign(state.config, cfg);
  }

  function money(n) {
    const val = Number(n || 0);
    const dec = state.config.decimales != null ? Number(state.config.decimales) : 0;
    const locale = state.config.locale || 'es-CL';
    return `${state.config.simboloMoneda} ${val.toLocaleString(locale, {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    })}`;
  }

  function escape(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(icon, title) {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon,
      title,
      showConfirmButton: false,
      timer: 2600,
      timerProgressBar: true,
    });
  }

  function error(err) {
    let text = err && err.message ? err.message : 'Ocurrio un error';
    if (err && err.details && Array.isArray(err.details)) {
      text = err.details.map((d) => `• ${d.message}`).join('\n');
    }
    Swal.fire({ icon: 'error', title: 'Error', text });
  }

  async function confirmDelete(msg) {
    const res = await Swal.fire({
      icon: 'warning',
      title: 'Confirmar',
      text: msg || 'Esta accion no se puede deshacer',
      showCancelButton: true,
      confirmButtonText: 'Si, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545',
    });
    return res.isConfirmed;
  }

  function badgeEstado(estado) {
    const map = {
      Pendiente: 'warning text-dark',
      Aprobado: 'success',
      Rechazado: 'danger',
    };
    return `<span class="badge badge-estado bg-${map[estado] || 'secondary'}">${escape(estado || '-')}</span>`;
  }

  function setTitle(t) {
    document.getElementById('pageTitle').textContent = t;
  }

  const view = () => document.getElementById('view');

  function loading() {
    view().innerHTML = '<div class="text-center py-5"><span class="spinner-border text-primary"></span></div>';
  }

  /**
   * Destruye la DataTable de una tabla si existe.
   * IMPORTANTE: llamar a esto ANTES de reemplazar el <tbody> manualmente, porque
   * destroy() restaura las filas que DataTables tenia cacheadas y pisaria el
   * contenido nuevo. El flujo correcto es: destroyDataTable -> set innerHTML -> dataTable.
   */
  function destroyDataTable(selector) {
    try {
      if (window.$ && $.fn.dataTable && $.fn.dataTable.isDataTable(selector)) {
        $(selector).DataTable().destroy();
      }
    } catch (_) { /* noop */ }
  }

  /**
   * Inicializa una DataTable sobre una tabla ya renderizada.
   */
  function dataTable(selector, options) {
    destroyDataTable(selector);
    return $(selector).DataTable(
      Object.assign(
        {
          pageLength: 10,
          order: [],
          language: {
            search: 'Buscar:',
            lengthMenu: 'Mostrar _MENU_',
            info: 'Mostrando _START_ a _END_ de _TOTAL_',
            infoEmpty: 'Sin registros',
            zeroRecords: 'No se encontraron coincidencias',
            paginate: { previous: 'Anterior', next: 'Siguiente' },
          },
        },
        options || {}
      )
    );
  }

  /**
   * Muestra un formulario en un modal de Bootstrap y resuelve con los valores
   * o null si se cancela.
   * @param {Object} cfg { title, fields:[{name,label,type,options,required,value,col}], submitText }
   */
  function formModal(cfg) {
    return new Promise((resolve) => {
      const id = `modal-${Date.now()}`;
      const fieldsHtml = cfg.fields
        .map((f) => {
          const col = f.col || 12;
          const val = f.value !== undefined && f.value !== null ? f.value : '';
          const req = f.required ? 'required' : '';
          let control;
          if (f.type === 'select') {
            const opts = (f.options || [])
              .map((o) => {
                const ov = typeof o === 'object' ? o.value : o;
                const ol = typeof o === 'object' ? o.label : o;
                const sel = String(ov) === String(val) ? 'selected' : '';
                return `<option value="${escape(ov)}" ${sel}>${escape(ol)}</option>`;
              })
              .join('');
            const dis = f.disabled ? 'disabled' : '';
            control = `<select class="form-select" name="${f.name}" ${req} ${dis}>${opts}</select>`;
          } else if (f.type === 'textarea') {
            control = `<textarea class="form-control" name="${f.name}" rows="2" ${req}>${escape(val)}</textarea>`;
          } else if (f.type === 'file') {
            control = `<input class="form-control" type="file" name="${f.name}" accept="${f.accept || ''}" />`;
          } else if (f.type === 'checkbox') {
            const ck = val ? 'checked' : '';
            control = `<div class="form-check"><input class="form-check-input" type="checkbox" name="${f.name}" ${ck} /><label class="form-check-label">${escape(f.label)}</label></div>`;
            return `<div class="col-${col} mb-3">${control}</div>`;
          } else {
            const dis = f.disabled ? 'disabled' : '';
            control = `<input class="form-control" type="${f.type || 'text'}" name="${f.name}" value="${escape(val)}" ${req} ${dis} ${f.step ? `step="${f.step}"` : ''} ${f.min ? `min="${f.min}"` : ''} />`;
          }
          const help = f.help ? `<div class="form-text">${escape(f.help)}</div>` : '';
          return `<div class="col-${col} mb-3"><label class="form-label">${escape(f.label)}${f.required ? ' *' : ''}</label>${control}${help}</div>`;
        })
        .join('');

      const html = `
        <div class="modal fade" id="${id}" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered ${cfg.size || ''}">
            <div class="modal-content">
              <form id="${id}-form">
                <div class="modal-header">
                  <h5 class="modal-title">${escape(cfg.title)}</h5>
                  <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body"><div class="row">${fieldsHtml}</div></div>
                <div class="modal-footer">
                  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                  <button type="submit" class="btn btn-primary">${escape(cfg.submitText || 'Guardar')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>`;

      const wrap = document.createElement('div');
      wrap.innerHTML = html;
      document.body.appendChild(wrap);
      const modalEl = wrap.querySelector('.modal');
      const modal = new bootstrap.Modal(modalEl);
      let submitted = false;

      wrap.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        submitted = true;
        modal.hide();
        // Reune valores; para checkbox devuelve boolean.
        const values = {};
        cfg.fields.forEach((f) => {
          if (f.type === 'checkbox') {
            values[f.name] = e.target.querySelector(`[name="${f.name}"]`).checked;
          } else if (f.type === 'file') {
            const input = e.target.querySelector(`[name="${f.name}"]`);
            values[f.name] = input.files[0] || null;
          } else {
            values[f.name] = fd.get(f.name);
          }
        });
        resolve(values);
      });

      modalEl.addEventListener('hidden.bs.modal', () => {
        wrap.remove();
        if (!submitted) resolve(null);
      });

      modal.show();
    });
  }

  window.ui = {
    setConfig,
    money,
    escape,
    toast,
    error,
    confirmDelete,
    badgeEstado,
    setTitle,
    loading,
    dataTable,
    destroyDataTable,
    formModal,
    view,
  };
})();
