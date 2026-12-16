// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 1. Kullanıcı Yönetimi
const { userService } = require('../02-business-logic-services/01-userService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const userController = {
  async sendRegisterCode(req, res) {
    const body = await parseBody(req);
    const result = userService.sendRegisterVerificationCode(body);
    sendJson(res, result.status, result.data);
  },

  async register(req, res) {
    const body = await parseBody(req);
    const result = userService.registerUser(body);
    sendJson(res, result.status, result.data);
  },

  async login(req, res) {
    const body = await parseBody(req);
    const result = userService.loginUser(body);
    sendJson(res, result.status, result.data);
  },

  async demoLogin(req, res) {
    const body = await parseBody(req);
    const result = userService.demoLogin(body);
    sendJson(res, result.status, result.data);
  },

  async getMe(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Oturum geçersiz veya süresi dolmuş.' });
    }
    sendJson(res, 200, {
      user: authUser,
      jwtInfo: { header: authUser.jwtHeader, payload: authUser.jwtPayload }
    });
  },

  async forgotPassword(req, res) {
    const body = await parseBody(req);
    const result = userService.forgotPassword(body);
    sendJson(res, result.status, result.data);
  },

  async resetPassword(req, res) {
    const body = await parseBody(req);
    const result = userService.resetPassword(body);
    sendJson(res, result.status, result.data);
  },

  async updateProfile(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = userService.updateProfile(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async updatePassword(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = userService.updatePassword(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async changeAccountStatus(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = userService.changeAccountStatus(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async acknowledgeHostAlerts(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = userService.acknowledgeHostAlerts(authUser, body);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { userController };

