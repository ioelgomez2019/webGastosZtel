'use strict';

/**
 * Almacen de archivos JSON con escritura atomica y serializada.
 *
 * - Lectura: parsea el archivo; si no existe devuelve el valor por defecto.
 * - Escritura: escribe en un archivo temporal y luego hace rename (atomico),
 *   evitando dejar archivos corruptos ante un fallo a mitad de escritura.
 * - Serializacion: por cada ruta de archivo se mantiene una cola (promesa
 *   encadenada) para que dos escrituras concurrentes no se pisen.
 *
 * Es la base de la implementacion de persistencia local que simula Google Sheets.
 */

const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

// Cola de operaciones por archivo. Clave: ruta absoluta; valor: ultima promesa.
const queues = new Map();

function enqueue(filePath, task) {
  const previous = queues.get(filePath) || Promise.resolve();
  // Encadena la nueva tarea; captura errores para no romper la cadena.
  const next = previous.then(task, task);
  queues.set(filePath, next.catch(() => {}));
  return next;
}

async function ensureDir(dir) {
  await fsp.mkdir(dir, { recursive: true });
}

/**
 * Lee y parsea un archivo JSON. Devuelve `defaultValue` si no existe.
 */
async function readJson(filePath, defaultValue = null) {
  try {
    const raw = await fsp.readFile(filePath, 'utf8');
    if (!raw.trim()) return defaultValue;
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return defaultValue;
    throw err;
  }
}

/**
 * Escritura atomica y serializada de un objeto/array como JSON.
 */
async function writeJson(filePath, data) {
  return enqueue(filePath, async () => {
    await ensureDir(path.dirname(filePath));
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    const payload = JSON.stringify(data, null, 2);
    await fsp.writeFile(tmp, payload, 'utf8');
    await fsp.rename(tmp, filePath);
    return data;
  });
}

/**
 * Lee-modifica-escribe de forma atomica dentro de la misma cola.
 * `mutator` recibe el contenido actual y devuelve el nuevo contenido.
 */
async function update(filePath, defaultValue, mutator) {
  return enqueue(filePath, async () => {
    await ensureDir(path.dirname(filePath));
    const current = await readJson(filePath, defaultValue);
    const nextValue = await mutator(current);
    const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(nextValue, null, 2), 'utf8');
    await fsp.rename(tmp, filePath);
    return nextValue;
  });
}

function existsSync(filePath) {
  return fs.existsSync(filePath);
}

module.exports = { readJson, writeJson, update, ensureDir, existsSync };
