'use strict';

/**
 * Almacenamiento de comprobantes en Google Drive.
 * Sube el archivo a la carpeta configurada, lo hace visible por enlace y
 * devuelve una URL que se guarda en el gasto (urlComprobante).
 */

const { Readable } = require('stream');
const IFileStorage = require('../interfaces/IFileStorage');
const { getClient } = require('./googleClient');

function bufferToStream(buffer) {
  const readable = new Readable();
  readable.push(buffer);
  readable.push(null);
  return readable;
}

class GoogleDriveStorage extends IFileStorage {
  get client() {
    return getClient();
  }

  async save(file) {
    const { drive, driveFolderId } = this.client;

    const created = await drive.files.create({
      requestBody: {
        name: `${Date.now()}-${file.originalname}`,
        parents: driveFolderId ? [driveFolderId] : undefined,
      },
      media: {
        mimeType: file.mimetype,
        body: bufferToStream(file.buffer),
      },
      fields: 'id, webViewLink',
      supportsAllDrives: true, // necesario para Unidades compartidas (Workspace)
    });

    const fileId = created.data.id;

    // Permiso de lectura por enlace (cualquiera con el link puede ver).
    try {
      await drive.permissions.create({
        fileId,
        requestBody: { role: 'reader', type: 'anyone' },
        supportsAllDrives: true,
      });
    } catch (_) { /* si la organizacion lo restringe, el enlace seguira sirviendo para el dueno */ }

    const url = created.data.webViewLink || `https://drive.google.com/file/d/${fileId}/view`;
    return { url, key: fileId };
  }

  async remove(urlOrKey) {
    if (!urlOrKey) return false;
    const { drive } = this.client;
    // Extrae el fileId del enlace o usa el valor tal cual.
    const match = String(urlOrKey).match(/[-\w]{25,}/);
    const fileId = match ? match[0] : urlOrKey;
    try {
      await drive.files.delete({ fileId, supportsAllDrives: true });
      return true;
    } catch (_) {
      return false;
    }
  }
}

module.exports = GoogleDriveStorage;
