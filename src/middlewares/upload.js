'use strict';

/**
 * Configuracion de Multer para subir comprobantes.
 * - Almacenamiento en memoria (el IFileStorage decide donde persistir).
 * - Limite de tamano y whitelist de mimetypes desde config.
 */

const multer = require('multer');
const config = require('../../config');
const ApiError = require('../utils/ApiError');

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: config.uploads.maxBytes },
  fileFilter: (req, file, cb) => {
    if (config.uploads.allowedMime.includes(file.mimetype)) {
      return cb(null, true);
    }
    return cb(ApiError.badRequest('Tipo de archivo no permitido (use JPG, PNG, WEBP o PDF)'));
  },
});

module.exports = upload;
