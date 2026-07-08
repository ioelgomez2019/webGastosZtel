'use strict';

/**
 * Middleware de autorizacion por rol (RBAC).
 * Uso: authorize(ROLES.ADMIN) o authorize(ROLES.ADMIN, ROLES.USER).
 * Debe montarse despues de `auth`.
 */

const ApiError = require('../utils/ApiError');

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden('No tiene permisos para esta accion'));
    }
    return next();
  };
}

module.exports = authorize;
