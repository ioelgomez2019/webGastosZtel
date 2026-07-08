'use strict';

const storeService = require('../services/storeService');
const createCrudController = require('./crudControllerFactory');

module.exports = createCrudController(storeService, {
  list: 'Tiendas',
  one: 'Tienda',
  created: 'Tienda creada',
  updated: 'Tienda actualizada',
  removed: 'Tienda eliminada',
});
