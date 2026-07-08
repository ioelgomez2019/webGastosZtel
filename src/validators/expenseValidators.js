'use strict';

const { body } = require('express-validator');

module.exports = {
  create: [
    body('tienda').trim().notEmpty().withMessage('La tienda es obligatoria'),
    body('categoria').trim().notEmpty().withMessage('La categoria es obligatoria'),
    body('monto').isFloat({ gt: 0 }).withMessage('El monto debe ser mayor a 0'),
    body('descripcion').optional().trim(),
    body('observacion').optional().trim(),
    body('fecha').optional().isISO8601().withMessage('Fecha invalida (YYYY-MM-DD)'),
  ],
  update: [
    body('tienda').optional().trim().notEmpty(),
    body('categoria').optional().trim().notEmpty(),
    body('monto').optional().isFloat({ gt: 0 }).withMessage('El monto debe ser mayor a 0'),
    body('descripcion').optional().trim(),
    body('observacion').optional().trim(),
    body('fecha').optional().isISO8601().withMessage('Fecha invalida (YYYY-MM-DD)'),
  ],
};
