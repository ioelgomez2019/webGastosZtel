'use strict';

const express = require('express');
const configController = require('../controllers/configController');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

router.use(auth);

// Lectura para cualquier autenticado (el frontend usa moneda/tema).
router.get('/', configController.get);
// Escritura solo administrador.
router.put('/', authorize(ROLES.ADMIN), configController.update);

module.exports = router;
