'use strict';

const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../middlewares/asyncHandler');
const { success } = require('../utils/apiResponse');

module.exports = {
  summary: asyncHandler(async (req, res) => {
    const { desde, hasta, tienda, categoria } = req.query;
    const data = await dashboardService.summary(req.user, { desde, hasta, tienda, categoria });
    return success(res, data, 'Resumen del dashboard');
  }),
};
