'use strict';

/**
 * Servicio de Logs del sistema (modulo 11). Solo lectura para el admin.
 *
 * Los logs son un artefacto de ejecucion (no dato de negocio) y el logger los
 * escribe siempre en data/logs.json. Por eso se leen del archivo local
 * independientemente de la persistencia configurada (json o google), evitando
 * gastar cuota de Google Sheets en registros de diagnostico.
 */

const path = require('path');
const config = require('../../config');
const { readJson } = require('../utils/fileStore');

const LOGS_FILE = path.join(config.paths.data, 'logs.json');

module.exports = {
  async list({ level } = {}) {
    let all = await readJson(LOGS_FILE, []);
    if (level) all = all.filter((l) => l.level === level);
    return all.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
  },
};
