'use strict';

/**
 * Servicio de Configuracion del sistema (modulo 10).
 * Guarda un unico documento de configuracion en data/config.json.
 */

const path = require('path');
const config = require('../../config');
const { readJson, writeJson } = require('../utils/fileStore');
const { isoNow } = require('../utils/dates');
const auditService = require('./auditService');

const FILE = path.join(config.paths.data, 'config.json');

const DEFAULTS = {
  nombreEmpresa: 'WebGastosZtel',
  moneda: 'CLP',
  simboloMoneda: '$',
  locale: 'es-CL',
  decimales: 0, // el peso chileno no usa decimales
  temaPorDefecto: 'light',
  itemsPorPagina: 10,
  fechaModificacion: isoNow(),
};

module.exports = {
  async get() {
    const current = await readJson(FILE, null);
    return current ? { ...DEFAULTS, ...current } : { ...DEFAULTS };
  },

  async update(patch, actor) {
    const before = await this.get();
    const allowed = ['nombreEmpresa', 'moneda', 'simboloMoneda', 'locale', 'decimales', 'temaPorDefecto', 'itemsPorPagina'];
    const next = { ...before };
    allowed.forEach((k) => {
      if (patch[k] !== undefined) next[k] = patch[k];
    });
    next.fechaModificacion = isoNow();
    await writeJson(FILE, next);
    await auditService.record({
      action: 'UPDATE',
      module: 'config',
      actor,
      before,
      after: next,
      description: 'Configuracion actualizada',
    });
    return next;
  },

  DEFAULTS,
};
