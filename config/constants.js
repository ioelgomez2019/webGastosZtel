'use strict';

/**
 * Constantes y enums compartidos del dominio.
 * Fuente unica de verdad para roles, estados y columnas del "Sheet".
 */

// Roles del sistema. Los codigos son estables; el nombre es editable.
const ROLES = {
  ADMIN: 'Administrador',
  USER: 'Usuario',
};

// Estados posibles de un gasto.
const EXPENSE_STATUS = {
  PENDING: 'Pendiente',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
};

const EXPENSE_STATUS_LIST = Object.values(EXPENSE_STATUS);

// Columnas del gasto tal como se almacenan (equivalente a la hoja de Google Sheets).
const EXPENSE_COLUMNS = [
  'id',
  'fecha',
  'hora',
  'idUsuario',
  'usuario',
  'rol',
  'tienda',
  'categoria',
  'monto',
  'descripcion',
  'observacion',
  'estado',
  'urlComprobante',
  'fechaCreacion',
  'fechaModificacion',
  'usuarioModificacion',
];

// Acciones registradas en auditoria.
const AUDIT_ACTIONS = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
};

// Modulos (entidades) auditables.
const MODULES = {
  AUTH: 'auth',
  USERS: 'users',
  ROLES: 'roles',
  CATEGORIES: 'categories',
  STORES: 'stores',
  EXPENSES: 'expenses',
  CONFIG: 'config',
  BACKUP: 'backup',
};

// Niveles de log.
const LOG_LEVELS = {
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
};

module.exports = {
  ROLES,
  EXPENSE_STATUS,
  EXPENSE_STATUS_LIST,
  EXPENSE_COLUMNS,
  AUDIT_ACTIONS,
  MODULES,
  LOG_LEVELS,
};
