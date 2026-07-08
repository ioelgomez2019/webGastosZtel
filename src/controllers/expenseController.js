'use strict';

const expenseService = require('../services/expenseService');
const asyncHandler = require('../middlewares/asyncHandler');
const { success, created } = require('../utils/apiResponse');

function pickFilters(query) {
  const { desde, hasta, tienda, categoria, estado, idUsuario } = query;
  return { desde, hasta, tienda, categoria, estado, idUsuario };
}

module.exports = {
  list: asyncHandler(async (req, res) => {
    const data = await expenseService.list(req.user, pickFilters(req.query));
    return success(res, data, 'Gastos');
  }),

  getById: asyncHandler(async (req, res) => {
    const data = await expenseService.getById(req.params.id, req.user);
    return success(res, data, 'Gasto');
  }),

  create: asyncHandler(async (req, res) => {
    const data = await expenseService.create(req.body, req.user, req.file || null);
    return created(res, data, 'Gasto registrado');
  }),

  update: asyncHandler(async (req, res) => {
    const data = await expenseService.update(req.params.id, req.body, req.user, req.file || null);
    return success(res, data, 'Gasto actualizado');
  }),

  remove: asyncHandler(async (req, res) => {
    await expenseService.remove(req.params.id, req.user);
    return success(res, null, 'Gasto eliminado');
  }),
};
