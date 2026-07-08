'use strict';

/**
 * Fabrica de controladores CRUD para servicios que exponen
 * list/getById/create/update/remove (roles, categorias, tiendas, usuarios).
 * Evita repetir el mismo boilerplate en cada controlador (DRY).
 */

const asyncHandler = require('../middlewares/asyncHandler');
const { success, created } = require('../utils/apiResponse');

function createCrudController(service, labels = {}) {
  const L = {
    list: labels.list || 'Listado',
    one: labels.one || 'Detalle',
    created: labels.created || 'Creado correctamente',
    updated: labels.updated || 'Actualizado correctamente',
    removed: labels.removed || 'Eliminado correctamente',
  };

  return {
    list: asyncHandler(async (req, res) => {
      const data = await service.list();
      return success(res, data, L.list);
    }),

    getById: asyncHandler(async (req, res) => {
      const data = await service.getById(req.params.id);
      return success(res, data, L.one);
    }),

    create: asyncHandler(async (req, res) => {
      const data = await service.create(req.body, req.user);
      return created(res, data, L.created);
    }),

    update: asyncHandler(async (req, res) => {
      const data = await service.update(req.params.id, req.body, req.user);
      return success(res, data, L.updated);
    }),

    remove: asyncHandler(async (req, res) => {
      await service.remove(req.params.id, req.user);
      return success(res, null, L.removed);
    }),
  };
}

module.exports = createCrudController;
