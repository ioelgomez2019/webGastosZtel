'use strict';

/**
 * Seed inicial. Se ejecuta en cada arranque pero solo crea datos si faltan
 * (idempotente). Garantiza roles del sistema, un usuario administrador,
 * y catalogos/config de ejemplo para poder usar la app de inmediato.
 */

const config = require('../config');
const { ROLES } = require('../config/constants');
const { getRepository } = require('./repositories/factory');
const { hash } = require('./utils/password');
const { isoNow } = require('./utils/dates');
const configService = require('./services/configService');
const logger = require('./utils/logger');

async function seedRoles() {
  const repo = getRepository('roles');
  const existing = await repo.getAll();
  const byName = new Set(existing.map((r) => r.nombre));
  const base = [
    { nombre: ROLES.ADMIN, descripcion: 'Acceso total al sistema', sistema: true },
    { nombre: ROLES.USER, descripcion: 'Registra y gestiona sus propios gastos', sistema: true },
  ];
  for (const r of base) {
    if (!byName.has(r.nombre)) {
      await repo.create({ ...r, activo: true, fechaCreacion: isoNow(), fechaModificacion: isoNow() });
    }
  }
}

async function seedAdmin() {
  const repo = getRepository('users');
  const all = await repo.getAll();
  const exists = all.some((u) => u.username.toLowerCase() === config.seed.admin.username.toLowerCase());
  if (exists) return;

  await repo.create({
    username: config.seed.admin.username,
    nombre: config.seed.admin.name,
    email: config.seed.admin.email,
    rol: ROLES.ADMIN,
    tienda: null,
    activo: true,
    password: await hash(config.seed.admin.password),
    fechaCreacion: isoNow(),
    fechaModificacion: isoNow(),
  });
  logger.info(`Usuario administrador semilla creado: ${config.seed.admin.username}`);
}

async function seedCatalog(collection, items) {
  const repo = getRepository(collection);
  const all = await repo.getAll();
  if (all.length > 0) return;
  for (const nombre of items) {
    await repo.create({
      nombre,
      descripcion: '',
      activo: true,
      fechaCreacion: isoNow(),
      fechaModificacion: isoNow(),
    });
  }
}

async function seedConfig() {
  // La configuracion vive en un archivo unico (config.json), no en una coleccion.
  // Persistimos los valores por defecto solo si el archivo aun no existe.
  const path = require('path');
  const { existsSync, writeJson } = require('./utils/fileStore');
  const file = path.join(config.paths.data, 'config.json');
  if (!existsSync(file)) {
    await writeJson(file, configService.DEFAULTS);
  }
}

async function runSeed() {
  await seedRoles();
  await seedAdmin();
  await seedCatalog('categories', [
    'Servicios',
    'Suministros',
    'Mantenimiento',
    'Transporte',
    'Alimentacion',
    'Otros',
  ]);
  await seedCatalog('stores', ['Tienda Central', 'Sucursal Norte', 'Sucursal Sur']);
  await seedConfig();
  logger.info('Seed inicial verificado/completado');
}

module.exports = runSeed;
