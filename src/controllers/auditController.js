'use strict';

const auditService = require('../services/auditService');
const asyncHandler = require('../middlewares/asyncHandler');
const { success } = require('../utils/apiResponse');

module.exports = {
  list: asyncHandler(async (req, res) => {
    const data = await auditService.list();
    return success(res, data, 'Auditoria');
  }),
};
