'use strict';

const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const auth = require('../middlewares/auth');

const router = express.Router();

router.use(auth);
router.get('/summary', dashboardController.summary);

module.exports = router;
