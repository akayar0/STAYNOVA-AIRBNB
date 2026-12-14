// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 7. Mesajlaşma
const { messageService } = require('../02-business-logic-services/07-messageService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const messageController = {
  async listThreads(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const result = messageService.getUserThreads(authUser);
    sendJson(res, result.status, result.data);
  },

  async sendMessage(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Mesaj göndermek için giriş yapınız.' });
    }
    const body = await parseBody(req);
    const result = messageService.sendMessage(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async archiveThread(req, res, threadKey) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = messageService.archiveThread(authUser, threadKey, body);
    sendJson(res, result.status, result.data);
  },

  async markRead(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = messageService.markMessagesRead(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async deleteThread(req, res, threadKey) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const result = messageService.deleteThread(authUser, threadKey);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { messageController };

