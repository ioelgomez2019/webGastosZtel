'use strict';

/**
 * Punto de entrada de WebGastosZtel.
 * Prepara directorios, ejecuta el seed inicial y levanta el servidor HTTP.
 */

const config = require('./config');
const app = require('./src/app');
const runSeed = require('./src/seed');
const logger = require('./src/utils/logger');
const { ensureDir } = require('./src/utils/fileStore');

/**
 * Comprueba que el Service Account puede abrir el spreadsheet configurado.
 * Da mensajes claros si falta el ID, las credenciales o el permiso de acceso.
 */
async function verifyGoogle() {
  if (!config.google.sheetId) {
    throw new Error('PERSISTENCE=google pero falta GOOGLE_SHEET_ID en .env');
  }
  const { getClient } = require('./src/repositories/google/googleClient');
  const client = getClient();
  try {
    const meta = await client.sheets.spreadsheets.get({ spreadsheetId: config.google.sheetId });
    logger.info(`Google Sheets conectado: "${meta.data.properties.title}"`);
    logger.info(`Service Account: ${client.serviceAccountEmail}`);
    // El aviso de Drive solo aplica si los comprobantes se guardan en Drive.
    if (config.fileStorage === 'google' && !config.google.driveFolderId) {
      logger.warn('GOOGLE_DRIVE_FOLDER_ID no definido: los comprobantes se subiran a la raiz del Drive del Service Account');
    }
  } catch (err) {
    const hint = err.code === 403 || err.code === 404
      ? `\n  -> Comparte el spreadsheet (ID: ${config.google.sheetId}) con el email ${client.serviceAccountEmail} como Editor.`
      : '';
    throw new Error(`No se pudo acceder a Google Sheets: ${err.message}${hint}`);
  }
}

async function bootstrap() {
  // Asegura la existencia de los directorios de datos.
  await ensureDir(config.paths.data);
  await ensureDir(config.uploads.dir);
  await ensureDir(config.paths.backups);

  // Si la persistencia es Google, valida credenciales/acceso antes de seguir.
  if (config.persistence === 'google') {
    await verifyGoogle();
  }

  // Datos semilla (idempotente).
  await runSeed();

  app.listen(config.port, () => {
    logger.info(`WebGastosZtel escuchando en http://localhost:${config.port} [${config.env}]`);
    logger.info(`Persistencia: ${config.persistence}`);
  });
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fallo al iniciar la aplicacion:', err);
  process.exit(1);
});

// Manejo de rechazos no capturados.
process.on('unhandledRejection', (reason) => {
  logger.error(`unhandledRejection: ${reason}`);
});
