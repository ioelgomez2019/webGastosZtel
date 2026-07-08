'use strict';

const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

/** Hashea una contrasena en texto plano. */
async function hash(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/** Compara una contrasena en texto plano contra su hash. */
async function compare(plain, hashed) {
  if (!hashed) return false;
  return bcrypt.compare(plain, hashed);
}

module.exports = { hash, compare };
