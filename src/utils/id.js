'use strict';

const { v4: uuidv4 } = require('uuid');

/** Genera un identificador unico (UUID v4). */
function newId() {
  return uuidv4();
}

/**
 * Genera un codigo corto legible con prefijo, util para IDs de gasto.
 * Ej: GAS-4F2A9C
 */
function shortCode(prefix = 'GAS') {
  return `${prefix}-${uuidv4().split('-')[0].toUpperCase()}`;
}

module.exports = { newId, shortCode };
