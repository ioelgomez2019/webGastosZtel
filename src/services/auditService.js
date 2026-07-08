'use strict';

/**
 * Servicio de auditoria (modulo 9).
 * Registra cada operacion relevante con quien, que, antes/despues y cuando.
 * Es invocado desde los demas servicios para mantener la trazabilidad (DRY).
 */

const { getRepository } = require('../repositories/factory');
const { isoNow } = require('../utils/dates');
const logger = require('../utils/logger');

const repo = () => getRepository('audit');

/**
 * @param {Object} entry
 * @param {string} entry.action  CREATE | UPDATE | DELETE | LOGIN | LOGOUT
 * @param {string} entry.module  modulo afectado
 * @param {Object} entry.actor   { id, username } que realiza la accion
 * @param {string} [entry.entityId]
 * @param {Object} [entry.before]
 * @param {Object} [entry.after]
 * @param {string} [entry.description]
 */
async function record(entry) {
  try {
    await repo().create({
      action: entry.action,
      module: entry.module,
      entityId: entry.entityId || null,
      actorId: entry.actor ? entry.actor.id : null,
      actorUsername: entry.actor ? entry.actor.username : 'sistema',
      before: entry.before || null,
      after: entry.after || null,
      description: entry.description || '',
      timestamp: isoNow(),
    });
  } catch (err) {
    logger.error(`No se pudo registrar auditoria: ${err.message}`);
  }
}

/** Lista registros de auditoria (mas recientes primero). */
async function list() {
  const all = await repo().getAll();
  return all.sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
}

module.exports = { record, list };
