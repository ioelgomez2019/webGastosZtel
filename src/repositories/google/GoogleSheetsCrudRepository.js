'use strict';

/**
 * Implementacion de ICrudRepository sobre Google Sheets.
 *
 * Modelo de datos:
 *   - Un unico spreadsheet (config.google.sheetId).
 *   - Una pestana (worksheet) por coleccion: users, roles, categories, stores,
 *     expenses, audit, logs.
 *   - Fila 1 = encabezados (nombres de campo). Filas siguientes = registros.
 *   - Los campos que son objetos/arrays (p.ej. audit.before/after) se guardan
 *     como JSON dentro de la celda y se reparsean al leer.
 *
 * Estrategia de escritura: read-modify-write de toda la pestana, serializado
 * por una cola en memoria. Es simple y correcto para el volumen de una app de
 * gastos; evita el manejo fragil de indices de fila de la API.
 */

const ICrudRepository = require('../interfaces/ICrudRepository');
const { getClient } = require('./googleClient');
const { newId } = require('../../utils/id');

// Cola de operaciones por pestana para evitar condiciones de carrera.
const queues = new Map();
function enqueue(key, task) {
  const prev = queues.get(key) || Promise.resolve();
  const next = prev.then(task, task);
  queues.set(key, next.catch(() => {}));
  return next;
}

function encodeCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return `json:${JSON.stringify(value)}`;
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return String(value);
}

function decodeCell(raw) {
  if (raw === '' || raw === undefined || raw === null) return '';
  if (typeof raw === 'string' && raw.startsWith('json:')) {
    try { return JSON.parse(raw.slice(6)); } catch (_) { return raw; }
  }
  if (raw === 'TRUE') return true;
  if (raw === 'FALSE') return false;
  return raw;
}

class GoogleSheetsCrudRepository extends ICrudRepository {
  constructor(collection, options = {}) {
    super();
    this.collection = collection; // nombre de la pestana
    this.idField = options.idField || 'id';
    this.generateId = options.generateId || newId;
    this.preferredColumns = options.columns || null; // orden de encabezados opcional
    this._ready = null;
  }

  get client() {
    return getClient();
  }

  /** Crea la pestana si no existe (una sola vez por instancia). */
  async _ensureSheet() {
    if (this._ready) return this._ready;
    this._ready = (async () => {
      const { sheets, spreadsheetId } = this.client;
      const meta = await sheets.spreadsheets.get({ spreadsheetId });
      const exists = meta.data.sheets.some(
        (s) => s.properties.title === this.collection
      );
      if (!exists) {
        await sheets.spreadsheets.batchUpdate({
          spreadsheetId,
          requestBody: {
            requests: [{ addSheet: { properties: { title: this.collection } } }],
          },
        });
      }
    })();
    return this._ready;
  }

  async _readRaw() {
    await this._ensureSheet();
    const { sheets, spreadsheetId } = this.client;
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${this.collection}`,
      valueRenderOption: 'UNFORMATTED_VALUE',
    });
    return res.data.values || [];
  }

  async getAll() {
    const rows = await this._readRaw();
    if (rows.length < 2) return [];
    const headers = rows[0];
    return rows.slice(1).map((row) => {
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = decodeCell(row[i]);
      });
      return obj;
    }).filter((o) => o[this.idField] !== '' && o[this.idField] !== undefined);
  }

  async getById(id) {
    const all = await this.getAll();
    return all.find((r) => String(r[this.idField]) === String(id)) || null;
  }

  async findOne(predicate) {
    const all = await this.getAll();
    return all.find(predicate) || null;
  }

  async find(predicate) {
    const all = await this.getAll();
    return all.filter(predicate);
  }

  /** Calcula el orden de encabezados: preferidos primero, luego el resto. */
  _computeHeaders(records) {
    const keys = new Set();
    if (this.preferredColumns) this.preferredColumns.forEach((k) => keys.add(k));
    records.forEach((r) => Object.keys(r).forEach((k) => keys.add(k)));
    keys.add(this.idField);
    // idField primero para legibilidad.
    const ordered = [this.idField, ...[...keys].filter((k) => k !== this.idField)];
    return ordered;
  }

  async _writeAll(records) {
    await this._ensureSheet();
    const { sheets, spreadsheetId } = this.client;
    const headers = this._computeHeaders(records);
    const values = [headers].concat(
      records.map((r) => headers.map((h) => encodeCell(r[h])))
    );
    // Limpia y reescribe toda la pestana.
    await sheets.spreadsheets.values.clear({
      spreadsheetId,
      range: `${this.collection}`,
    });
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${this.collection}!A1`,
      valueInputOption: 'RAW',
      requestBody: { values },
    });
    return records;
  }

  async create(data) {
    return enqueue(this.collection, async () => {
      const record = { ...data };
      if (!record[this.idField]) record[this.idField] = this.generateId();
      const all = await this.getAll();
      all.push(record);
      await this._writeAll(all);
      return record;
    });
  }

  async update(id, patch) {
    return enqueue(this.collection, async () => {
      const all = await this.getAll();
      const idx = all.findIndex((r) => String(r[this.idField]) === String(id));
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...patch, [this.idField]: id };
      await this._writeAll(all);
      return all[idx];
    });
  }

  async remove(id) {
    return enqueue(this.collection, async () => {
      const all = await this.getAll();
      const next = all.filter((r) => String(r[this.idField]) !== String(id));
      const removed = next.length !== all.length;
      if (removed) await this._writeAll(next);
      return removed;
    });
  }

  async replaceAll(records) {
    return enqueue(this.collection, async () => {
      await this._writeAll(Array.isArray(records) ? records : []);
      return records;
    });
  }
}

module.exports = GoogleSheetsCrudRepository;
