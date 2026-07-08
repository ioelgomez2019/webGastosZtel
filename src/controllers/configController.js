'use strict';

const configService = require('../services/configService');
const asyncHandler = require('../middlewares/asyncHandler');
const { success } = require('../utils/apiResponse');

module.exports = {
  get: asyncHandler(async (req, res) => {
    const data = await configService.get();
    return success(res, data, 'Configuracion');
  }),

  update: asyncHandler(async (req, res) => {
    const data = await configService.update(req.body, req.user);
    return success(res, data, 'Configuracion actualizada');
  }),
};
