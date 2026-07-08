'use strict';

const express = require('express');
const storeController = require('../controllers/storeController');
const catalogValidators = require('../validators/catalogValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

router.use(auth);

router.get('/', storeController.list);
router.get('/:id', storeController.getById);
router.post('/', authorize(ROLES.ADMIN), validate(catalogValidators.create), storeController.create);
router.put('/:id', authorize(ROLES.ADMIN), validate(catalogValidators.update), storeController.update);
router.delete('/:id', authorize(ROLES.ADMIN), storeController.remove);

module.exports = router;
