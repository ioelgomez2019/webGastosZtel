'use strict';

/**
 * Enrutador raiz de la API. Monta cada modulo bajo /api/<modulo>.
 */

const express = require('express');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'WebGastosZtel API operativa', data: { ts: new Date().toISOString() } });
});

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/roles', require('./roleRoutes'));
router.use('/categories', require('./categoryRoutes'));
router.use('/stores', require('./storeRoutes'));
router.use('/expenses', require('./expenseRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/reports', require('./reportRoutes'));
router.use('/audit', require('./auditRoutes'));
router.use('/config', require('./configRoutes'));
router.use('/logs', require('./logRoutes'));
router.use('/backup', require('./backupRoutes'));

module.exports = router;
