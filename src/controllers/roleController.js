'use strict';

const roleService = require('../services/roleService');
const createCrudController = require('./crudControllerFactory');

module.exports = createCrudController(roleService, {
  list: 'Roles',
  one: 'Rol',
  created: 'Rol creado',
  updated: 'Rol actualizado',
  removed: 'Rol eliminado',
});
