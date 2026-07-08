'use strict';

/**
 * Middleware de autenticacion.
 * Extrae el JWT del header Authorization, lo verifica y adjunta el usuario
 * decodificado a req.user. Rechaza con 401 si falta o es invalido.
 */

const { verifyAccess } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(ApiError.unauthorized('Token de acceso ausente'));
  }

  try {
    const payload = verifyAccess(token);
    req.user = {
      id: payload.sub,
      username: payload.username,
      name: payload.name,
      roleId: payload.roleId,
      role: payload.role,
    };
    return next();
  } catch (err) {
    return next(ApiError.unauthorized('Token invalido o expirado'));
  }
}

module.exports = auth;
