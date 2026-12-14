// backend/modules/08-favoriler/favoriteRoutes.js — KATMAN 4: Favoriler Rotaları (2. Kişi - AU | AIR-22)
const { favoriteController } = require('../../layers/03-presentation-controllers/08-favoriteController');

async function handleFavoriteRoutes(req, pathname, method, parseBody, sendJson) {
  if (pathname === '/api/favorites' && method === 'GET') {
    const result = favoriteController.handleList(req);
    sendJson(result.status, result.data);
    return true;
  }

  if ((pathname === '/api/favorites/toggle' || pathname === '/api/favorites') && method === 'POST') {
    const body = await parseBody(req);
    const result = favoriteController.handleToggle(req, body);
    sendJson(result.status, result.data);
    return true;
  }

  return false;
}

module.exports = { handleFavoriteRoutes };
