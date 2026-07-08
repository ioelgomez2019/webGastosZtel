'use strict';

/* eslint-disable no-unused-vars */

/**
 * Contrato de un repositorio CRUD generico.
 * Cualquier implementacion (JSON local, Google Sheets, etc.) debe respetar
 * estas firmas para ser intercambiable sin tocar la capa de servicios (SOLID/DIP).
 */
class ICrudRepository {
  /** @returns {Promise<Array<Object>>} */
  async getAll() {
    throw new Error('No implementado: getAll');
  }

  /** @param {string} id @returns {Promise<Object|null>} */
  async getById(id) {
    throw new Error('No implementado: getById');
  }

  /**
   * @param {(record: Object) => boolean} predicate
   * @returns {Promise<Object|null>}
   */
  async findOne(predicate) {
    throw new Error('No implementado: findOne');
  }

  /** @param {Object} data @returns {Promise<Object>} */
  async create(data) {
    throw new Error('No implementado: create');
  }

  /** @param {string} id @param {Object} patch @returns {Promise<Object|null>} */
  async update(id, patch) {
    throw new Error('No implementado: update');
  }

  /** @param {string} id @returns {Promise<boolean>} */
  async remove(id) {
    throw new Error('No implementado: remove');
  }

  /** Reemplaza toda la coleccion (uso en importacion/backup). */
  async replaceAll(records) {
    throw new Error('No implementado: replaceAll');
  }
}

module.exports = ICrudRepository;
