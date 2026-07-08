'use strict';

/* eslint-disable no-unused-vars */

/**
 * Contrato de almacenamiento de archivos (comprobantes).
 * Implementaciones: LocalFileStorage (actual) y GoogleDriveStorage (diferida).
 */
class IFileStorage {
  /**
   * Guarda un archivo y devuelve su URL/identificador publico.
   * @param {{ buffer: Buffer, originalname: string, mimetype: string }} file
   * @returns {Promise<{ url: string, key: string }>}
   */
  async save(file) {
    throw new Error('No implementado: save');
  }

  /**
   * Elimina un archivo por su URL/clave. No debe fallar si no existe.
   * @param {string} urlOrKey
   * @returns {Promise<boolean>}
   */
  async remove(urlOrKey) {
    throw new Error('No implementado: remove');
  }
}

module.exports = IFileStorage;
