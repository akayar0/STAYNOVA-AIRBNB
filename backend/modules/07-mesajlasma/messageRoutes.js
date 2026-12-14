// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 7. Mesajlaşma Modülü
const { messageController } = require('../../layers/03-presentation-controllers/07-messageController');

async function handleMessageRoutes(req, res, pathname) {
  if (pathname === '/api/messages' && req.method === 'GET') {
    await messageController.listThreads(req, res);
    return true;
  }
  if (pathname === '/api/messages' && req.method === 'POST') {
    await messageController.sendMessage(req, res);
    return true;
  }
  if (pathname === '/api/messages/read' && (req.method === 'PUT' || req.method === 'POST')) {
    await messageController.markRead(req, res);
    return true;
  }
  if (pathname.startsWith('/api/messages/thread/') && pathname.endsWith('/archive') && req.method === 'PUT') {
    const threadKey = decodeURIComponent(pathname.split('/')[4]);
    await messageController.archiveThread(req, res, threadKey);
    return true;
  }
  if (pathname.startsWith('/api/messages/thread/') && req.method === 'DELETE') {
    const threadKey = decodeURIComponent(pathname.split('/')[4]);
    await messageController.deleteThread(req, res, threadKey);
    return true;
  }
  return false;
}

module.exports = { handleMessageRoutes };
