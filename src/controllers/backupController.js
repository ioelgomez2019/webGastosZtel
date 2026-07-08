'use strict';

const backupService = require('../services/backupService');
const asyncHandler = require('../middlewares/asyncHandler');
const { success } = require('../utils/apiResponse');

module.exports = {
  // Descarga el respaldo como archivo JSON (y lo guarda en /backups).
  export: asyncHandler(async (req, res) => {
    const { filename, payload } = await backupService.export(req.user);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.send(JSON.stringify(payload, null, 2));
  }),

  import: asyncHandler(async (req, res) => {
    await backupService.import(req.body, req.user);
    return success(res, null, 'Respaldo importado correctamente');
  }),
};
