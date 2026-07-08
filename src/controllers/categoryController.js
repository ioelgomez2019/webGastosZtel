'use strict';

const categoryService = require('../services/categoryService');
const createCrudController = require('./crudControllerFactory');

module.exports = createCrudController(categoryService, {
  list: 'Categorias',
  one: 'Categoria',
  created: 'Categoria creada',
  updated: 'Categoria actualizada',
  removed: 'Categoria eliminada',
});
