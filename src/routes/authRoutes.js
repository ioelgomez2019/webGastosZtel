'use strict';

const express = require('express');
const authController = require('../controllers/authController');
const authValidators = require('../validators/authValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');

const router = express.Router();

router.post('/login', validate(authValidators.login), authController.login);
router.post('/refresh', validate(authValidators.refresh), authController.refresh);
router.get('/me', auth, authController.me);
router.post('/logout', auth, authController.logout);

module.exports = router;
