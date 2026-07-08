'use strict';

/**
 * Formato uniforme de respuestas de la API (DRY).
 * Todas las respuestas siguen la forma { success, message, data }.
 */

function success(res, data = null, message = 'OK', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

function created(res, data = null, message = 'Creado correctamente') {
  return success(res, data, message, 201);
}

function fail(res, statusCode = 400, message = 'Error', details = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    details,
  });
}

module.exports = { success, created, fail };
