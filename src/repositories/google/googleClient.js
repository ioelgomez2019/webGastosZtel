'use strict';

/**
 * Cliente unico de Google APIs (Sheets + Drive) autenticado con un
 * Service Account. Reutiliza una sola instancia de auth en todo el proceso.
 *
 * Credenciales: se aceptan tres formas (config.google.credentials):
 *   1. Ruta a un archivo .json (GOOGLE_SERVICE_ACCOUNT_JSON=./credentials/sa.json)
 *   2. El JSON completo pegado en la variable (util en Render/Railway)
 *   3. El JSON en base64
 */

const fs = require('fs');
const { google } = require('googleapis');
const config = require('../../../config');

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive',
];

let cached = null;

function loadCredentials() {
  const raw = (config.google.credentials || '').trim();
  if (!raw) {
    throw new Error(
      'Faltan credenciales de Google. Defina GOOGLE_SERVICE_ACCOUNT_JSON (ruta o JSON) en .env'
    );
  }

  // Caso 1: JSON directo.
  if (raw.startsWith('{')) {
    return JSON.parse(raw);
  }
  // Caso 2: base64 de un JSON.
  if (/^[A-Za-z0-9+/=]+$/.test(raw) && raw.length > 100) {
    try {
      const decoded = Buffer.from(raw, 'base64').toString('utf8');
      if (decoded.trim().startsWith('{')) return JSON.parse(decoded);
    } catch (_) { /* no era base64, sigue como ruta */ }
  }
  // Caso 3: ruta a archivo.
  if (!fs.existsSync(raw)) {
    throw new Error(`No se encontro el archivo de credenciales de Google: ${raw}`);
  }
  return JSON.parse(fs.readFileSync(raw, 'utf8'));
}

function getClient() {
  if (cached) return cached;

  const credentials = loadCredentials();
  const auth = new google.auth.GoogleAuth({ credentials, scopes: SCOPES });

  cached = {
    auth,
    sheets: google.sheets({ version: 'v4', auth }),
    drive: google.drive({ version: 'v3', auth }),
    spreadsheetId: config.google.sheetId,
    driveFolderId: config.google.driveFolderId,
    serviceAccountEmail: credentials.client_email,
  };
  return cached;
}

module.exports = { getClient, SCOPES };
