'use strict';

/**
 * Servicio de Autenticacion (modulo 1).
 * Valida credenciales, emite tokens JWT y registra login/logout en auditoria.
 */

const ApiError = require('../utils/ApiError');
const { compare } = require('../utils/password');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');
const userService = require('./userService');
const auditService = require('./auditService');

function buildTokenPayload(user) {
  return {
    sub: user.id,
    username: user.username,
    name: user.nombre,
    role: user.rol,
  };
}

module.exports = {
  async login(username, password) {
    const user = await userService.getRawByUsername(username);
    if (!user || !user.activo) {
      throw ApiError.unauthorized('Credenciales invalidas');
    }
    const ok = await compare(password, user.password);
    if (!ok) {
      throw ApiError.unauthorized('Credenciales invalidas');
    }

    const payload = buildTokenPayload(user);
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh({ sub: user.id });

    await auditService.record({
      action: 'LOGIN',
      module: 'auth',
      actor: { id: user.id, username: user.username },
      description: 'Inicio de sesion',
    });

    return {
      accessToken,
      refreshToken,
      user: userService.sanitize(user),
    };
  },

  async refresh(refreshToken) {
    if (!refreshToken) throw ApiError.unauthorized('Refresh token ausente');
    let decoded;
    try {
      decoded = verifyRefresh(refreshToken);
    } catch (_) {
      throw ApiError.unauthorized('Refresh token invalido o expirado');
    }
    const user = await userService.getById(decoded.sub);
    if (!user || !user.activo) throw ApiError.unauthorized('Usuario no valido');
    return { accessToken: signAccess(buildTokenPayload(user)) };
  },

  async logout(actor) {
    await auditService.record({
      action: 'LOGOUT',
      module: 'auth',
      actor,
      description: 'Cierre de sesion',
    });
    return true;
  },
};
