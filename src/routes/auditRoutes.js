'use strict';

const express = require('express');
const auditController = require('../controllers/auditController');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

router.use(auth, authorize(ROLES.ADMIN));
router.get('/', auditController.list);

module.exports = router;
