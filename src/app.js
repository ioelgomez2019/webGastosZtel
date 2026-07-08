'use strict';

/**
 * Configuracion de la aplicacion Express.
 * Middlewares de seguridad, servido de estaticos, montaje de la API y
 * manejadores de error. El arranque del servidor vive en server.js.
 */

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const config = require('../config');
const apiRoutes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// --- Seguridad ---
// CSP deshabilitado porque el frontend carga librerias desde CDNs.
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(cors());

// --- Parsers ---
app.use(express.json({ limit: '15mb' })); // 15mb para permitir import de respaldos
app.use(express.urlencoded({ extended: true }));

// --- Rate limiting general ---
const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', generalLimiter);

// Rate limiting mas estricto para login (anti fuerza bruta).
const loginLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.loginMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Demasiados intentos de inicio de sesion, intente mas tarde' },
});
app.use('/api/auth/login', loginLimiter);

// --- Estaticos ---
app.use('/uploads', express.static(config.paths.uploads));
app.use(express.static(config.paths.public));

// --- API ---
app.use('/api', apiRoutes);

// SPA/paginas: cualquier ruta no-API sirve el index del frontend.
app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) return next();
  return res.sendFile('index.html', { root: config.paths.public });
});

// --- Manejo de errores ---
app.use('/api', notFound);
app.use(errorHandler);

module.exports = app;
