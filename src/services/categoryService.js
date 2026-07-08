'use strict';

/** Servicio de Categorias (modulo 4). CRUD de catalogo generico. */

const createCatalogService = require('./catalogServiceFactory');

module.exports = createCatalogService({
  collection: 'categories',
  moduleName: 'categories',
  uniqueField: 'nombre',
  label: 'Categoria',
});
