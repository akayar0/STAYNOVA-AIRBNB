// backend/modules/07-mesajlasma/messageRoutes.js — KATMAN 4: Mesajlaşma Rotaları (2. Kişi - AU | AIR-56)
const { messageController } = require('../../layers/03-presentation-controllers/07-messageController');

async function handleMessageRoutes(req, pathname, method, parseBody, sendJson) {
  if (pathname === '/api/messages' && method === 'GET') {
    const result = messageController.handleGetThreads(req);
    sendJson(result.status, result.data);
    return true;
  }

  if (pathname === '/api/messages' && method === 'POST') {
    const body = await parseBody(req);
    const result = messageController.handleSendMessage(req, body);
    sendJson(result.status, result.data);
    return true;
  }

  const readMatch = pathname.match(/^\/api\/messages\/([^/]+)\/read$/);
  if (readMatch && method === 'PUT') {
    const result = messageController.handleMarkRead(req, decodeURIComponent(readMatch[1]));
    sendJson(result.status, result.data);
    return true;
  }

  const archiveMatch = pathname.match(/^\/api\/messages\/([^/]+)\/archive$/);
  if (archiveMatch && method === 'PUT') {
    const body = await parseBody(req);
    const result = messageController.handleToggleArchive(req, decodeURIComponent(archiveMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  return false;
}

module.exports = { handleMessageRoutes };
