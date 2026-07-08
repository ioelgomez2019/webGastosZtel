'use strict';

const ApiError = require('../utils/ApiError');

/** Captura rutas /api no existentes y delega al error handler. */
function notFound(req, res, next) {
  next(ApiError.notFound(`Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
