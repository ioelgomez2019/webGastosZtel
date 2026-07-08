'use strict';

/**
 * Servicio de Roles (modulo 3).
 * Reutiliza el catalogo generico y agrega proteccion de roles del sistema.
 */

const createCatalogService = require('./catalogServiceFactory');
const { getRepository } = require('../repositories/factory');
const ApiError = require('../utils/ApiError');
const { ROLES } = require('../../config/constants');

const base = createCatalogService({
  collection: 'roles',
  moduleName: 'roles',
  uniqueField: 'nombre',
  label: 'Rol',
});

const SYSTEM_ROLES = [ROLES.ADMIN, ROLES.USER];

async function usersUsingRole(roleName) {
  const users = await getRepository('users').getAll();
  return users.filter((u) => u.rol === roleName).length;
}

module.exports = {
  ...base,

  async remove(id, actor) {
    const role = await base.getById(id);
    if (SYSTEM_ROLES.includes(role.nombre)) {
      throw ApiError.forbidden('No se puede eliminar un rol del sistema');
    }
    const count = await usersUsingRole(role.nombre);
    if (count > 0) {
      throw ApiError.conflict(`El rol esta asignado a ${count} usuario(s)`);
    }
    return base.remove(id, actor);
  },
};
