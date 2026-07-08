'use strict';

const logService = require('../services/logService');
const asyncHandler = require('../middlewares/asyncHandler');
const { success } = require('../utils/apiResponse');

module.exports = {
  list: asyncHandler(async (req, res) => {
    const data = await logService.list({ level: req.query.level });
    return success(res, data, 'Logs del sistema');
  }),
};
