'use strict';

const { body } = require('express-validator');

module.exports = {
  login: [
    body('username').trim().notEmpty().withMessage('El usuario es obligatorio'),
    body('password').notEmpty().withMessage('La contrasena es obligatoria'),
  ],
  refresh: [body('refreshToken').notEmpty().withMessage('refreshToken es obligatorio')],
};
