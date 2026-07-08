'use strict';

const jwt = require('jsonwebtoken');
const config = require('../../config');

/** Firma un access token con el payload dado. */
function signAccess(payload) {
  return jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
}

/** Firma un refresh token. */
function signRefresh(payload) {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
}

/** Verifica y decodifica un access token. Lanza si es invalido/expirado. */
function verifyAccess(token) {
  return jwt.verify(token, config.jwt.secret);
}

/** Verifica y decodifica un refresh token. */
function verifyRefresh(token) {
  return jwt.verify(token, config.jwt.refreshSecret);
}

module.exports = { signAccess, signRefresh, verifyAccess, verifyRefresh };
