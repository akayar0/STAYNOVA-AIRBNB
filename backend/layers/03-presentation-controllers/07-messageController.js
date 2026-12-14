// backend/layers/03-presentation-controllers/07-messageController.js — KATMAN 3: Mesajlaşma Kontrolcü (2. Kişi - AU | AIR-56)
const { messageService } = require('../02-business-logic-services/07-messageService');
const { extractAuthUser } = require('../../middleware/authMiddleware');

const messageController = {
  handleGetThreads(req) {
    const authUser = extractAuthUser(req);
    return messageService.getThreadsForUser(authUser);
  },

  handleSendMessage(req, body) {
    const authUser = extractAuthUser(req);
    return messageService.sendMessage(authUser, body);
  },

  handleMarkRead(req, threadKey) {
    const authUser = extractAuthUser(req);
    return messageService.markRead(authUser, threadKey);
  },

  handleToggleArchive(req, threadKey, body) {
    const authUser = extractAuthUser(req);
    return messageService.toggleArchive(authUser, threadKey, body);
  }
};

module.exports = { messageController };
