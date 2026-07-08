'use strict';

const { body } = require('express-validator');

module.exports = {
  create: [
    body('username')
      .trim()
      .isLength({ min: 3 })
      .withMessage('El usuario debe tener al menos 3 caracteres'),
    body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Correo invalido'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('La contrasena debe tener al menos 6 caracteres'),
    body('rol').trim().notEmpty().withMessage('El rol es obligatorio'),
  ],
  update: [
    body('username').optional().trim().isLength({ min: 3 }),
    body('nombre').optional().trim().notEmpty(),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Correo invalido'),
    body('password')
      .optional({ checkFalsy: true })
      .isLength({ min: 6 })
      .withMessage('La contrasena debe tener al menos 6 caracteres'),
  ],
};
