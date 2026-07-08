'use strict';

const express = require('express');
const logController = require('../controllers/logController');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

router.use(auth, authorize(ROLES.ADMIN));
router.get('/', logController.list);

module.exports = router;
