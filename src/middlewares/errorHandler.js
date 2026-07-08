'use strict';

/**
 * Manejador central de errores.
 * - Normaliza ApiError (operacional) y errores inesperados.
 * - No filtra el stack en produccion.
 * - Registra errores 5xx en el logger.
 */

const config = require('../../config');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');
const { fail } = require('../utils/apiResponse');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = 'Error interno del servidor';
  let details = null;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err && err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'El archivo o cuerpo de la solicitud es demasiado grande';
  } else if (err && err.name === 'MulterError') {
    statusCode = 400;
    message = `Error al subir archivo: ${err.message}`;
  } else if (err && err.message) {
    message = config.isProduction ? 'Error interno del servidor' : err.message;
  }

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} -> ${err.stack || err.message}`);
  }

  return fail(res, statusCode, message, config.isProduction ? details : details);
}

module.exports = errorHandler;
