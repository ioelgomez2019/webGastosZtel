'use strict';

/**
 * Almacenamiento de comprobantes en el disco local (mock de Google Drive).
 * Guarda archivos en uploads/comprobantes y devuelve una URL publica servida
 * por Express (/uploads/comprobantes/<archivo>).
 */

const path = require('path');
const fsp = require('fs/promises');
const config = require('../../../config');
const IFileStorage = require('../interfaces/IFileStorage');
const { ensureDir } = require('../../utils/fileStore');
const { newId } = require('../../utils/id');

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

class LocalFileStorage extends IFileStorage {
  constructor() {
    super();
    this.dir = config.uploads.dir;
    this.publicPath = config.uploads.publicPath;
  }

  async save(file) {
    await ensureDir(this.dir);
    const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname) || '';
    const key = `${Date.now()}-${newId()}${ext}`;
    const dest = path.join(this.dir, key);
    await fsp.writeFile(dest, file.buffer);
    return { url: `${this.publicPath}/${key}`, key };
  }

  async remove(urlOrKey) {
    if (!urlOrKey) return false;
    const key = urlOrKey.startsWith(this.publicPath)
      ? urlOrKey.slice(this.publicPath.length + 1)
      : urlOrKey;
    try {
      await fsp.unlink(path.join(this.dir, key));
      return true;
    } catch (_) {
      return false; // no existir no es un error
    }
  }
}

module.exports = LocalFileStorage;
