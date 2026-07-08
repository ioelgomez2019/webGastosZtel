'use strict';

const express = require('express');
const backupController = require('../controllers/backupController');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const { ROLES } = require('../../config/constants');

const router = express.Router();

router.use(auth, authorize(ROLES.ADMIN));
router.get('/export', backupController.export);
router.post('/import', backupController.import);

module.exports = router;
