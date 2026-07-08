'use strict';

/**
 * Logger simple: escribe a consola y persiste en data/logs.json (modulo 11).
 * Se mantiene un tope de registros para que el archivo no crezca sin limite.
 */

const path = require('path');
const config = require('../../config');
const { LOG_LEVELS } = require('../../config/constants');
const { update } = require('./fileStore');
const { newId } = require('./id');

const LOGS_FILE = path.join(config.paths.data, 'logs.json');
const MAX_LOGS = 5000;

async function persist(level, message, meta) {
  try {
    await update(LOGS_FILE, [], (logs) => {
      logs.push({
        id: newId(),
        level,
        message,
        meta: meta || null,
        timestamp: new Date().toISOString(),
      });
      // Conserva solo los ultimos MAX_LOGS.
      return logs.length > MAX_LOGS ? logs.slice(logs.length - MAX_LOGS) : logs;
    });
  } catch (_) {
    // Nunca dejar que un fallo de logging tumbe la request.
  }
}

function stamp(level, message) {
  return `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message}`;
}

const logger = {
  info(message, meta) {
    // eslint-disable-next-line no-console
    console.log(stamp(LOG_LEVELS.INFO, message));
    return persist(LOG_LEVELS.INFO, message, meta);
  },
  warn(message, meta) {
    // eslint-disable-next-line no-console
    console.warn(stamp(LOG_LEVELS.WARN, message));
    return persist(LOG_LEVELS.WARN, message, meta);
  },
  error(message, meta) {
    // eslint-disable-next-line no-console
    console.error(stamp(LOG_LEVELS.ERROR, message));
    return persist(LOG_LEVELS.ERROR, message, meta);
  },
};

module.exports = logger;
