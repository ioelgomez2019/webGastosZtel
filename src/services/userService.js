'use strict';

/**
 * Servicio de Usuarios (modulo 2).
 * Maneja hash de contrasenas, unicidad de username/email y auditoria.
 * Nunca expone el hash de contrasena hacia afuera.
 */

const { getRepository } = require('../repositories/factory');
const ApiError = require('../utils/ApiError');
const { hash } = require('../utils/password');
const { isoNow } = require('../utils/dates');
const auditService = require('./auditService');

const repo = () => getRepository('users');

/** Quita campos sensibles antes de devolver un usuario. */
function sanitize(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

async function assertUnique({ username, email }, excludeId = null) {
  const all = await repo().getAll();
  const uname = String(username || '').trim().toLowerCase();
  const mail = String(email || '').trim().toLowerCase();
  const clash = all.find(
    (u) =>
      u.id !== excludeId &&
      (u.username.toLowerCase() === uname ||
        (mail && u.email && u.email.toLowerCase() === mail))
  );
  if (clash) {
    throw ApiError.conflict('El usuario o correo ya existe');
  }
}

module.exports = {
  sanitize,

  async list() {
    const all = await repo().getAll();
    return all.map(sanitize).sort((a, b) => a.username.localeCompare(b.username));
  },

  async getById(id) {
    const user = await repo().getById(id);
    if (!user) throw ApiError.notFound('Usuario no encontrado');
    return sanitize(user);
  },

  /** Uso interno (auth): devuelve el usuario con su hash. */
  async getRawByUsername(username) {
    const uname = String(username || '').trim().toLowerCase();
    return repo().findOne((u) => u.username.toLowerCase() === uname);
  },

  async create(data, actor) {
    await assertUnique(data);
    const record = await repo().create({
      username: data.username.trim(),
      nombre: data.nombre.trim(),
      email: (data.email || '').trim(),
      rol: data.rol,
      tienda: data.tienda || null,
      activo: data.activo !== undefined ? data.activo : true,
      password: await hash(data.password),
      fechaCreacion: isoNow(),
      fechaModificacion: isoNow(),
    });
    await auditService.record({
      action: 'CREATE',
      module: 'users',
      actor,
      entityId: record.id,
      after: sanitize(record),
      description: `Usuario ${record.username} creado`,
    });
    return sanitize(record);
  },

  async update(id, patch, actor) {
    const before = await repo().getById(id);
    if (!before) throw ApiError.notFound('Usuario no encontrado');

    if (patch.username || patch.email) {
      await assertUnique(
        { username: patch.username || before.username, email: patch.email || before.email },
        id
      );
    }

    const next = { fechaModificacion: isoNow() };
    ['username', 'nombre', 'email', 'rol', 'tienda', 'activo'].forEach((k) => {
      if (patch[k] !== undefined) next[k] = patch[k];
    });
    if (patch.password) {
      next.password = await hash(patch.password);
    }

    const updated = await repo().update(id, next);
    await auditService.record({
      action: 'UPDATE',
      module: 'users',
      actor,
      entityId: id,
      before: sanitize(before),
      after: sanitize(updated),
      description: `Usuario ${updated.username} actualizado`,
    });
    return sanitize(updated);
  },

  async remove(id, actor) {
    const before = await repo().getById(id);
    if (!before) throw ApiError.notFound('Usuario no encontrado');
    if (actor && actor.id === id) {
      throw ApiError.conflict('No puede eliminar su propio usuario');
    }
    await repo().remove(id);
    await auditService.record({
      action: 'DELETE',
      module: 'users',
      actor,
      entityId: id,
      before: sanitize(before),
      description: `Usuario ${before.username} eliminado`,
    });
    return true;
  },
};
