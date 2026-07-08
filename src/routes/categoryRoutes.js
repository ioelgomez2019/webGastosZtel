'use strict';

const express = require('express');
const categoryController = require('../controllers/categoryController');
const catalogValidators = require('../validators/catalogValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

router.use(auth);

router.get('/', categoryController.list);
router.get('/:id', categoryController.getById);
router.post('/', authorize(ROLES.ADMIN), validate(catalogValidators.create), categoryController.create);
router.put('/:id', authorize(ROLES.ADMIN), validate(catalogValidators.update), categoryController.update);
router.delete('/:id', authorize(ROLES.ADMIN), categoryController.remove);

module.exports = router;
