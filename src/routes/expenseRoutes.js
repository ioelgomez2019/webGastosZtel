'use strict';

const express = require('express');
const expenseController = require('../controllers/expenseController');
const expenseValidators = require('../validators/expenseValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const router = express.Router();

// Cualquier usuario autenticado registra/gestiona gastos; el servicio aplica
// la visibilidad y propiedad segun rol.
router.use(auth);

router.get('/', expenseController.list);
router.get('/:id', expenseController.getById);

// upload.single antes de validar: multer llena req.body con los campos de texto.
router.post(
  '/',
  upload.single('comprobante'),
  validate(expenseValidators.create),
  expenseController.create
);
router.put(
  '/:id',
  upload.single('comprobante'),
  validate(expenseValidators.update),
  expenseController.update
);
router.delete('/:id', expenseController.remove);

module.exports = router;
