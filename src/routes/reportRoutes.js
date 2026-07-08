'use strict';

const express = require('express');
const reportController = require('../controllers/reportController');
const auth = require('../middlewares/auth');

const router = express.Router();

router.use(auth);
router.get('/expenses', reportController.expenses);

module.exports = router;
