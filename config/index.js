'use strict';

/**
 * Carga de configuracion central.
 * Lee variables de entorno (.env) una sola vez y expone un objeto tipado.
 * Ningun otro modulo deberia leer process.env directamente (DRY).
 */

const path = require('path');
require('dotenv').config();

const ROOT_DIR = path.resolve(__dirname, '..');

const toInt = (value, fallback) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
};

const config = {
  root: ROOT_DIR,
  env: process.env.NODE_ENV || 'development',
  isProduction: (process.env.NODE_ENV || 'development') === 'production',
  port: toInt(process.env.PORT, 3000),

  jwt: {
    secret: process.env.JWT_SECRET || 'dev_secret_inseguro_cambiar',
    expiresIn: process.env.JWT_EXPIRES_IN || '12h',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_inseguro',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  rateLimit: {
    windowMs: toInt(process.env.RATE_LIMIT_WINDOW_MIN, 15) * 60 * 1000,
    max: toInt(process.env.RATE_LIMIT_MAX, 300),
    loginMax: toInt(process.env.LOGIN_RATE_LIMIT_MAX, 10),
  },

  persistence: (process.env.PERSISTENCE || 'json').toLowerCase(),

  // Almacenamiento de comprobantes: 'local', 'google' (Drive) o 'cloudinary'.
  // Por defecto sigue a PERSISTENCE, pero puede fijarse por separado.
  // Ej: PERSISTENCE=google + FILE_STORAGE=cloudinary => datos en Sheets, archivos en Cloudinary.
  fileStorage: (() => {
    const v = (process.env.FILE_STORAGE || process.env.PERSISTENCE || 'json').toLowerCase();
    if (v === 'google') return 'google';
    if (v === 'cloudinary') return 'cloudinary';
    return 'local';
  })(),

  uploads: {
    maxBytes: toInt(process.env.UPLOAD_MAX_MB, 5) * 1024 * 1024,
    dir: path.join(ROOT_DIR, 'uploads', 'comprobantes'),
    publicPath: '/uploads/comprobantes',
    allowedMime: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  },

  paths: {
    data: path.join(ROOT_DIR, 'data'),
    uploads: path.join(ROOT_DIR, 'uploads'),
    backups: path.join(ROOT_DIR, 'backups'),
    public: path.join(ROOT_DIR, 'public'),
  },

  seed: {
    admin: {
      username: process.env.SEED_ADMIN_USERNAME || 'admin',
      password: process.env.SEED_ADMIN_PASSWORD || 'Admin123*',
      name: process.env.SEED_ADMIN_NAME || 'Administrador del Sistema',
      email: process.env.SEED_ADMIN_EMAIL || 'admin@webgastosztel.local',
    },
  },

  google: {
    // Credenciales del Service Account: ruta a un .json, el JSON completo, o base64.
    credentials: process.env.GOOGLE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_CREDENTIALS_JSON || '',
    sheetId: process.env.GOOGLE_SHEET_ID || '',
    driveFolderId: process.env.GOOGLE_DRIVE_FOLDER_ID || '',
  },
};

module.exports = config;
