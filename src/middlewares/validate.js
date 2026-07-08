'use strict';

/**
 * Middleware que ejecuta las reglas de express-validator y, si hay errores,
 * responde 400 con el detalle. Se usa asi:
 *   router.post('/', validate(userValidators.create), controller.create)
 */

const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(validations) {
  return async (req, res, next) => {
    // Ejecuta todas las validaciones declaradas.
    await Promise.all(validations.map((v) => v.run(req)));

    const result = validationResult(req);
    if (result.isEmpty()) return next();

    const details = result.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return next(ApiError.badRequest('Datos invalidos', details));
  };
}

module.exports = validate;
