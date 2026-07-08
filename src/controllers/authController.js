'use strict';

const authService = require('../services/authService');
const userService = require('../services/userService');
const asyncHandler = require('../middlewares/asyncHandler');
const { success } = require('../utils/apiResponse');

module.exports = {
  login: asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    const result = await authService.login(username, password);
    return success(res, result, 'Sesion iniciada');
  }),

  refresh: asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    return success(res, result, 'Token renovado');
  }),

  me: asyncHandler(async (req, res) => {
    const user = await userService.getById(req.user.id);
    return success(res, user, 'Usuario actual');
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.user);
    return success(res, null, 'Sesion cerrada');
  }),
};
