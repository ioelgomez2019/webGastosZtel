'use strict';

/**
 * Factory de repositorios (Inversion de dependencias).
 * Selecciona la implementacion segun config.persistence y cachea instancias
 * por coleccion. Los servicios solo dependen de este factory, nunca de una
 * implementacion concreta.
 */

const config = require('../../config');
const JsonCrudRepository = require('./json/JsonCrudRepository');
const LocalFileStorage = require('./local/LocalFileStorage');
const GoogleSheetsCrudRepository = require('./google/GoogleSheetsCrudRepository');
const GoogleDriveStorage = require('./google/GoogleDriveStorage');
const CloudinaryFileStorage = require('./cloudinary/CloudinaryFileStorage');
const { shortCode } = require('../utils/id');
const { EXPENSE_COLUMNS } = require('../../config/constants');

const repoCache = new Map();
let fileStorageInstance = null;

const USE_GOOGLE = config.persistence === 'google';

// Colecciones que usan codigo corto legible en vez de UUID.
const ID_STRATEGY = {
  expenses: () => shortCode('GAS'),
};

// Orden preferido de columnas en Google Sheets (para hojas legibles).
const COLUMN_ORDER = {
  expenses: EXPENSE_COLUMNS,
  users: ['id', 'username', 'nombre', 'email', 'rol', 'tienda', 'activo'],
  roles: ['id', 'nombre', 'descripcion', 'sistema', 'activo'],
  categories: ['id', 'nombre', 'descripcion', 'activo'],
  stores: ['id', 'nombre', 'descripcion', 'activo'],
};

/**
 * Devuelve (y cachea) un repositorio CRUD para la coleccion indicada.
 * @param {string} collection ej: 'users', 'roles', 'expenses'
 * @returns {import('./interfaces/ICrudRepository')}
 */
function getRepository(collection) {
  if (repoCache.has(collection)) return repoCache.get(collection);

  const options = {};
  if (ID_STRATEGY[collection]) options.generateId = ID_STRATEGY[collection];
  if (COLUMN_ORDER[collection]) options.columns = COLUMN_ORDER[collection];

  const RepoClass = USE_GOOGLE ? GoogleSheetsCrudRepository : JsonCrudRepository;
  const instance = new RepoClass(collection, options);
  repoCache.set(collection, instance);
  return instance;
}

/**
 * Devuelve (y cachea) el almacenamiento de archivos configurado.
 * @returns {import('./interfaces/IFileStorage')}
 */
function getFileStorage() {
  if (fileStorageInstance) return fileStorageInstance;
  if (config.fileStorage === 'google') {
    fileStorageInstance = new GoogleDriveStorage();
  } else if (config.fileStorage === 'cloudinary') {
    fileStorageInstance = new CloudinaryFileStorage();
  } else {
    fileStorageInstance = new LocalFileStorage();
  }
  return fileStorageInstance;
}

module.exports = { getRepository, getFileStorage };
