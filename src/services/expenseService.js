'use strict';

/**
 * Servicio de Gastos (modulo 6) — el corazon del sistema.
 *
 * Reglas de negocio (centralizadas aqui, no en el controller — DRY/SOLID):
 *  - Un Usuario solo puede ver / editar / eliminar SUS propios gastos.
 *  - Un Administrador puede operar sobre todos.
 *  - El comprobante se guarda via IFileStorage (local o Drive).
 *  - Cada operacion queda auditada.
 *
 * Los registros usan exactamente las columnas definidas en EXPENSE_COLUMNS.
 */

const { getRepository, getFileStorage } = require('../repositories/factory');
const ApiError = require('../utils/ApiError');
const { ROLES, EXPENSE_STATUS, EXPENSE_STATUS_LIST } = require('../../config/constants');
const { today, now, isoNow } = require('../utils/dates');
const auditService = require('./auditService');

const repo = () => getRepository('expenses');
const storage = () => getFileStorage();

function isAdmin(actor) {
  return actor && actor.role === ROLES.ADMIN;
}

/** Verifica que el actor pueda operar sobre un gasto concreto. */
function assertOwnership(expense, actor) {
  if (isAdmin(actor)) return;
  if (expense.idUsuario !== actor.id) {
    throw ApiError.forbidden('Solo puede acceder a sus propios gastos');
  }
}

function parseAmount(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) {
    throw ApiError.badRequest('El monto debe ser un numero mayor a 0');
  }
  return Math.round(n * 100) / 100;
}

module.exports = {
  /**
   * Lista gastos aplicando visibilidad por rol y filtros opcionales.
   * @param {Object} actor
   * @param {Object} [filters] { desde, hasta, tienda, categoria, estado, idUsuario }
   */
  async list(actor, filters = {}) {
    let all = await repo().getAll();

    // Visibilidad: usuario no-admin solo ve lo suyo.
    if (!isAdmin(actor)) {
      all = all.filter((e) => e.idUsuario === actor.id);
    } else if (filters.idUsuario) {
      all = all.filter((e) => e.idUsuario === filters.idUsuario);
    }

    if (filters.desde) all = all.filter((e) => e.fecha >= filters.desde);
    if (filters.hasta) all = all.filter((e) => e.fecha <= filters.hasta);
    if (filters.tienda) all = all.filter((e) => e.tienda === filters.tienda);
    if (filters.categoria) all = all.filter((e) => e.categoria === filters.categoria);
    if (filters.estado) all = all.filter((e) => e.estado === filters.estado);

    return all.sort((a, b) => {
      const ka = `${a.fecha} ${a.hora}`;
      const kb = `${b.fecha} ${b.hora}`;
      return ka < kb ? 1 : -1; // mas reciente primero
    });
  },

  async getById(id, actor) {
    const expense = await repo().getById(id);
    if (!expense) throw ApiError.notFound('Gasto no encontrado');
    assertOwnership(expense, actor);
    return expense;
  },

  /**
   * Crea un gasto. `file` es opcional (comprobante multipart en memoria).
   */
  async create(data, actor, file = null) {
    const monto = parseAmount(data.monto);
    const estado = EXPENSE_STATUS_LIST.includes(data.estado)
      ? data.estado
      : EXPENSE_STATUS.PENDING;

    let comprobante = null;
    if (file) {
      const saved = await storage().save(file);
      comprobante = saved.url;
    }

    const record = await repo().create({
      fecha: data.fecha || today(),
      hora: data.hora || now(),
      idUsuario: actor.id,
      usuario: actor.name || actor.username,
      rol: actor.role,
      tienda: data.tienda,
      categoria: data.categoria,
      monto,
      descripcion: (data.descripcion || '').trim(),
      observacion: (data.observacion || '').trim(),
      estado,
      urlComprobante: comprobante,
      fechaCreacion: isoNow(),
      fechaModificacion: isoNow(),
      usuarioModificacion: actor.username,
    });

    await auditService.record({
      action: 'CREATE',
      module: 'expenses',
      actor,
      entityId: record.id,
      after: record,
      description: `Gasto registrado por ${monto}`,
    });
    return record;
  },

  async update(id, data, actor, file = null) {
    const before = await repo().getById(id);
    if (!before) throw ApiError.notFound('Gasto no encontrado');
    assertOwnership(before, actor);

    const patch = { fechaModificacion: isoNow(), usuarioModificacion: actor.username };
    if (data.fecha !== undefined) patch.fecha = data.fecha;
    if (data.hora !== undefined) patch.hora = data.hora;
    if (data.tienda !== undefined) patch.tienda = data.tienda;
    if (data.categoria !== undefined) patch.categoria = data.categoria;
    if (data.monto !== undefined) patch.monto = parseAmount(data.monto);
    if (data.descripcion !== undefined) patch.descripcion = String(data.descripcion).trim();
    if (data.observacion !== undefined) patch.observacion = String(data.observacion).trim();

    // El estado solo lo cambia un administrador.
    if (data.estado !== undefined && isAdmin(actor)) {
      if (!EXPENSE_STATUS_LIST.includes(data.estado)) {
        throw ApiError.badRequest('Estado invalido');
      }
      patch.estado = data.estado;
    }

    // Reemplazo de comprobante.
    if (file) {
      const saved = await storage().save(file);
      patch.urlComprobante = saved.url;
      if (before.urlComprobante) {
        await storage().remove(before.urlComprobante);
      }
    }

    const updated = await repo().update(id, patch);
    await auditService.record({
      action: 'UPDATE',
      module: 'expenses',
      actor,
      entityId: id,
      before,
      after: updated,
      description: 'Gasto actualizado',
    });
    return updated;
  },

  async remove(id, actor) {
    const before = await repo().getById(id);
    if (!before) throw ApiError.notFound('Gasto no encontrado');
    assertOwnership(before, actor);

    await repo().remove(id);
    if (before.urlComprobante) {
      await storage().remove(before.urlComprobante);
    }
    await auditService.record({
      action: 'DELETE',
      module: 'expenses',
      actor,
      entityId: id,
      before,
      description: 'Gasto eliminado',
    });
    return true;
  },
};
