'use strict';

const express = require('express');
const roleController = require('../controllers/roleController');
const catalogValidators = require('../validators/catalogValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

router.use(auth);

// Lectura permitida a cualquier usuario autenticado (para formularios).
router.get('/', roleController.list);
router.get('/:id', roleController.getById);

// Escritura solo administrador.
router.post('/', authorize(ROLES.ADMIN), validate(catalogValidators.create), roleController.create);
router.put('/:id', authorize(ROLES.ADMIN), validate(catalogValidators.update), roleController.update);
router.delete('/:id', authorize(ROLES.ADMIN), roleController.remove);

module.exports = router;
