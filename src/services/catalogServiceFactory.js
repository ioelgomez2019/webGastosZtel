'use strict';

/**
 * Fabrica de servicios CRUD para catalogos simples (roles, categorias, tiendas).
 * Encapsula la logica repetida: unicidad por nombre, timestamps y auditoria (DRY).
 *
 * Los modulos que necesiten reglas extra pueden envolver el servicio generado.
 */

const { getRepository } = require('../repositories/factory');
const ApiError = require('../utils/ApiError');
const { isoNow } = require('../utils/dates');
const auditService = require('./auditService');

/**
 * @param {Object} cfg
 * @param {string} cfg.collection  nombre de la coleccion (archivo)
 * @param {string} cfg.moduleName  nombre del modulo para auditoria
 * @param {string} [cfg.uniqueField='nombre'] campo que debe ser unico
 * @param {string} [cfg.label='Registro'] etiqueta para mensajes
 */
function createCatalogService(cfg) {
  const uniqueField = cfg.uniqueField || 'nombre';
  const label = cfg.label || 'Registro';
  const repo = () => getRepository(cfg.collection);

  const normalize = (v) => String(v || '').trim().toLowerCase();

  async function assertUnique(value, excludeId = null) {
    const existing = await repo().findOne(
      (r) => normalize(r[uniqueField]) === normalize(value) && r.id !== excludeId
    );
    if (existing) {
      throw ApiError.conflict(`Ya existe un ${label.toLowerCase()} con ese ${uniqueField}`);
    }
  }

  return {
    async list() {
      const all = await repo().getAll();
      return all.sort((a, b) => String(a[uniqueField]).localeCompare(String(b[uniqueField])));
    },

    async getById(id) {
      const record = await repo().getById(id);
      if (!record) throw ApiError.notFound(`${label} no encontrado`);
      return record;
    },

    async create(data, actor) {
      await assertUnique(data[uniqueField]);
      const record = await repo().create({
        ...data,
        activo: data.activo !== undefined ? data.activo : true,
        fechaCreacion: isoNow(),
        fechaModificacion: isoNow(),
      });
      await auditService.record({
        action: 'CREATE',
        module: cfg.moduleName,
        actor,
        entityId: record.id,
        after: record,
        description: `${label} creado`,
      });
      return record;
    },

    async update(id, patch, actor) {
      const before = await this.getById(id);
      if (patch[uniqueField] !== undefined) {
        await assertUnique(patch[uniqueField], id);
      }
      const updated = await repo().update(id, {
        ...patch,
        fechaModificacion: isoNow(),
      });
      await auditService.record({
        action: 'UPDATE',
        module: cfg.moduleName,
        actor,
        entityId: id,
        before,
        after: updated,
        description: `${label} actualizado`,
      });
      return updated;
    },

    async remove(id, actor) {
      const before = await this.getById(id);
      await repo().remove(id);
      await auditService.record({
        action: 'DELETE',
        module: cfg.moduleName,
        actor,
        entityId: id,
        before,
        description: `${label} eliminado`,
      });
      return true;
    },
  };
}

module.exports = createCatalogService;
