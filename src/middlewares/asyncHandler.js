'use strict';

/**
 * Envuelve un controlador async para propagar cualquier rechazo al
 * manejador central de errores sin repetir try/catch (DRY).
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = asyncHandler;
