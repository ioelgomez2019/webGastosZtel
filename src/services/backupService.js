'use strict';

/**
 * Servicio de Backup (modulo 12).
 * Exporta todas las colecciones a un unico archivo JSON en /backups y permite
 * reimportarlas. Las contrasenas se conservan hasheadas (no se exponen en claro).
 */

const path = require('path');
const config = require('../../config');
const { getRepository } = require('../repositories/factory');
const { readJson, writeJson, ensureDir } = require('../utils/fileStore');
const { isoNow } = require('../utils/dates');
const configService = require('./configService');
const auditService = require('./auditService');
const ApiError = require('../utils/ApiError');

// Colecciones de negocio (viven en la persistencia configurada: json o google).
const COLLECTIONS = ['users', 'roles', 'categories', 'stores', 'expenses', 'audit'];
const LOGS_FILE = path.join(config.paths.data, 'logs.json');

module.exports = {
  /** Genera un objeto de respaldo con todas las colecciones + config. */
  async build() {
    const payload = {
      meta: {
        app: 'WebGastosZtel',
        version: 1,
        generatedAt: isoNow(),
      },
      config: await configService.get(),
      collections: {},
    };
    for (const name of COLLECTIONS) {
      payload.collections[name] = await getRepository(name).getAll();
    }
    // Los logs son locales (artefacto de ejecucion), se incluyen desde el archivo.
    payload.collections.logs = await readJson(LOGS_FILE, []);
    return payload;
  },

  /** Construye el respaldo y lo guarda en /backups, devolviendo la ruta. */
  async export(actor) {
    const payload = await this.build();
    await ensureDir(config.paths.backups);
    const filename = `backup-${isoNow().replace(/[:.]/g, '-')}.json`;
    const filePath = path.join(config.paths.backups, filename);
    await writeJson(filePath, payload);
    await auditService.record({
      action: 'CREATE',
      module: 'backup',
      actor,
      description: `Respaldo generado: ${filename}`,
    });
    return { filename, filePath, payload };
  },

  /** Reemplaza las colecciones con las del respaldo proporcionado. */
  async import(payload, actor) {
    if (!payload || !payload.collections) {
      throw ApiError.badRequest('Formato de respaldo invalido');
    }
    for (const name of COLLECTIONS) {
      if (Array.isArray(payload.collections[name])) {
        await getRepository(name).replaceAll(payload.collections[name]);
      }
    }
    if (Array.isArray(payload.collections.logs)) {
      await writeJson(LOGS_FILE, payload.collections.logs);
    }
    if (payload.config) {
      await writeJson(path.join(config.paths.data, 'config.json'), payload.config);
    }
    await auditService.record({
      action: 'UPDATE',
      module: 'backup',
      actor,
      description: 'Respaldo importado (colecciones reemplazadas)',
    });
    return true;
  },
};
