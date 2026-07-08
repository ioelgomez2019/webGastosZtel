'use strict';

const express = require('express');
const userController = require('../controllers/userController');
const userValidators = require('../validators/userValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

// Todo el modulo de usuarios es exclusivo del administrador.
router.use(auth, authorize(ROLES.ADMIN));

router.get('/', userController.list);
router.get('/:id', userController.getById);
router.post('/', validate(userValidators.create), userController.create);
router.put('/:id', validate(userValidators.update), userController.update);
router.delete('/:id', userController.remove);

module.exports = router;
