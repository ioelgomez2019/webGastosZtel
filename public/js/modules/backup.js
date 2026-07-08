/* global api, ui, Swal */
/** Modulo Backup (12): exporta e importa el respaldo completo (admin). */
(function () {
  'use strict';

  async function render() {
    ui.view().innerHTML = `
      <div class="row g-3">
        <div class="col-md-6">
          <div class="card p-4 h-100">
            <h5><i class="fa-solid fa-download me-2"></i>Exportar respaldo</h5>
            <p class="text-muted-2">Descarga un archivo JSON con todas las colecciones (usuarios, catalogos, gastos, auditoria y logs) y la configuracion.</p>
            <button class="btn btn-primary" id="btnExport"><i class="fa-solid fa-file-arrow-down me-1"></i>Generar y descargar</button>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card p-4 h-100">
            <h5><i class="fa-solid fa-upload me-2"></i>Importar respaldo</h5>
            <p class="text-muted-2 text-danger"><i class="fa-solid fa-triangle-exclamation me-1"></i>Reemplaza los datos actuales por los del archivo.</p>
            <input type="file" class="form-control mb-2" id="importFile" accept="application/json">
            <button class="btn btn-outline-danger" id="btnImport"><i class="fa-solid fa-file-arrow-up me-1"></i>Restaurar</button>
          </div>
        </div>
      </div>`;

    document.getElementById('btnExport').addEventListener('click', async () => {
      try {
        const { blob, headers } = await api.raw('GET', '/backup/export');
        const disposition = headers.get('Content-Disposition') || '';
        const match = disposition.match(/filename="?([^"]+)"?/);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = match ? match[1] : 'backup.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        ui.toast('success', 'Respaldo generado');
      } catch (err) {
        ui.error(err);
      }
    });

    document.getElementById('btnImport').addEventListener('click', async () => {
      const file = document.getElementById('importFile').files[0];
      if (!file) return ui.toast('warning', 'Seleccione un archivo');
      const confirmed = await Swal.fire({
        icon: 'warning',
        title: 'Restaurar respaldo',
        text: 'Esto reemplazara todos los datos actuales. Continuar?',
        showCancelButton: true,
        confirmButtonText: 'Si, restaurar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#dc3545',
      });
      if (!confirmed.isConfirmed) return undefined;
      try {
        const text = await file.text();
        const payload = JSON.parse(text);
        await api.post('/backup/import', payload);
        ui.toast('success', 'Respaldo restaurado');
      } catch (err) {
        ui.error(err);
      }
      return undefined;
    });
  }

  (window.WZ_VIEWS = window.WZ_VIEWS || {}).backup = render;
})();
