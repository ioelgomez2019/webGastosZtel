'use strict';

/** Servicio de Tiendas (modulo 5). CRUD de catalogo generico. */

const createCatalogService = require('./catalogServiceFactory');

module.exports = createCatalogService({
  collection: 'stores',
  moduleName: 'stores',
  uniqueField: 'nombre',
  label: 'Tienda',
});
