'use strict';

/**
 * Implementacion de ICrudRepository sobre un archivo JSON local.
 * Cada instancia gestiona una coleccion (un archivo) en data/<nombre>.json.
 *
 * Simula el comportamiento de una hoja de Google Sheets: una coleccion de
 * filas/registros con un identificador. Sustituirla por Google es cuestion de
 * proveer otra clase con las mismas firmas en el factory.
 */

const path = require('path');
const config = require('../../../config');
const ICrudRepository = require('../interfaces/ICrudRepository');
const { readJson, writeJson, update } = require('../../utils/fileStore');
const { newId } = require('../../utils/id');

class JsonCrudRepository extends ICrudRepository {
  /**
   * @param {string} collection nombre del archivo sin extension (ej: 'users')
   * @param {{ idField?: string, generateId?: () => string }} [options]
   */
  constructor(collection, options = {}) {
    super();
    this.collection = collection;
    this.filePath = path.join(config.paths.data, `${collection}.json`);
    this.idField = options.idField || 'id';
    this.generateId = options.generateId || newId;
  }

  async getAll() {
    return readJson(this.filePath, []);
  }

  async getById(id) {
    const all = await this.getAll();
    return all.find((r) => r[this.idField] === id) || null;
  }

  async findOne(predicate) {
    const all = await this.getAll();
    return all.find(predicate) || null;
  }

  async find(predicate) {
    const all = await this.getAll();
    return all.filter(predicate);
  }

  async create(data) {
    const record = { ...data };
    if (!record[this.idField]) {
      record[this.idField] = this.generateId();
    }
    await update(this.filePath, [], (all) => {
      all.push(record);
      return all;
    });
    return record;
  }

  async update(id, patch) {
    let updated = null;
    await update(this.filePath, [], (all) => {
      const idx = all.findIndex((r) => r[this.idField] === id);
      if (idx === -1) return all;
      all[idx] = { ...all[idx], ...patch, [this.idField]: id };
      updated = all[idx];
      return all;
    });
    return updated;
  }

  async remove(id) {
    let removed = false;
    await update(this.filePath, [], (all) => {
      const next = all.filter((r) => r[this.idField] !== id);
      removed = next.length !== all.length;
      return next;
    });
    return removed;
  }

  async replaceAll(records) {
    await writeJson(this.filePath, Array.isArray(records) ? records : []);
    return records;
  }
}

module.exports = JsonCrudRepository;
