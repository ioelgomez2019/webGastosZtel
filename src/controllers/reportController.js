'use strict';

const reportService = require('../services/reportService');
const asyncHandler = require('../middlewares/asyncHandler');
const ApiError = require('../utils/ApiError');

function pickFilters(query) {
  const { desde, hasta, tienda, categoria, estado, idUsuario } = query;
  return { desde, hasta, tienda, categoria, estado, idUsuario };
}

module.exports = {
  expenses: asyncHandler(async (req, res) => {
    const format = (req.query.format || 'csv').toLowerCase();
    const filters = pickFilters(req.query);
    const stamp = new Date().toISOString().slice(0, 10);

    if (format === 'csv') {
      const csv = await reportService.csv(req.user, filters);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="gastos-${stamp}.csv"`);
      return res.send(csv);
    }

    if (format === 'excel' || format === 'xlsx') {
      const buffer = await reportService.excel(req.user, filters);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="gastos-${stamp}.xlsx"`);
      return res.send(Buffer.from(buffer));
    }

    if (format === 'pdf') {
      const buffer = await reportService.pdf(req.user, filters);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="gastos-${stamp}.pdf"`);
      return res.send(buffer);
    }

    throw ApiError.badRequest('Formato no soportado (use csv, excel o pdf)');
  }),
};
