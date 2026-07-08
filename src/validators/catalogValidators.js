'use strict';

const { body } = require('express-validator');

/** Validadores reutilizables para catalogos con campo `nombre`. */
module.exports = {
  create: [
    body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
    body('descripcion').optional().trim(),
    body('activo').optional().isBoolean().withMessage('activo debe ser booleano'),
  ],
  update: [
    body('nombre').optional().trim().notEmpty().withMessage('El nombre no puede quedar vacio'),
    body('descripcion').optional().trim(),
    body('activo').optional().isBoolean(),
  ],
};
