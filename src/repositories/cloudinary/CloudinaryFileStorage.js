'use strict';

/**
 * Almacenamiento de comprobantes en Cloudinary (imagenes y PDF).
 *
 * Alternativa a Google Drive cuando la cuenta no permite Unidades compartidas.
 * Funciona bien en hosting efimero (Render): los archivos viven en Cloudinary,
 * no en el disco del servidor.
 *
 * Configuracion: definir la variable de entorno CLOUDINARY_URL, que el SDK lee
 * automaticamente. Formato:
 *   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
 */

const cloudinary = require('cloudinary').v2;
const IFileStorage = require('../interfaces/IFileStorage');

const FOLDER = 'webgastosztel/comprobantes';

class CloudinaryFileStorage extends IFileStorage {
  constructor() {
    super();
    // El SDK se autoconfigura desde CLOUDINARY_URL. Validamos que exista.
    if (!process.env.CLOUDINARY_URL) {
      throw new Error(
        'FILE_STORAGE=cloudinary pero falta la variable CLOUDINARY_URL ' +
          '(formato: cloudinary://api_key:api_secret@cloud_name)'
      );
    }
    cloudinary.config({ secure: true });
  }

  save(file) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { resource_type: 'auto', folder: FOLDER },
        (err, result) => {
          if (err) return reject(err);
          return resolve({ url: result.secure_url, key: result.public_id });
        }
      );
      stream.end(file.buffer);
    });
  }

  /**
   * Elimina el archivo. Deriva el public_id y el resource_type desde la URL
   * de Cloudinary. Nunca lanza (borrar es best-effort).
   */
  async remove(urlOrKey) {
    if (!urlOrKey) return false;
    try {
      let publicId = urlOrKey;
      let resourceType = 'image';

      if (/^https?:\/\//.test(urlOrKey)) {
        const rtMatch = urlOrKey.match(/\/(image|raw|video)\/upload\//);
        if (rtMatch) resourceType = rtMatch[1];
        // Todo lo que sigue a /upload/, sin la version (vNNN/) ni la extension.
        const afterUpload = urlOrKey.split('/upload/')[1] || '';
        publicId = afterUpload
          .replace(/^v\d+\//, '')
          .replace(/\.[^/.]+$/, '');
      }

      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
      return true;
    } catch (_) {
      return false;
    }
  }
}

module.exports = CloudinaryFileStorage;
