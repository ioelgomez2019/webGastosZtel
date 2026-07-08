'use strict';

const userService = require('../services/userService');
const createCrudController = require('./crudControllerFactory');

module.exports = createCrudController(userService, {
  list: 'Usuarios',
  one: 'Usuario',
  created: 'Usuario creado',
  updated: 'Usuario actualizado',
  removed: 'Usuario eliminado',
});
