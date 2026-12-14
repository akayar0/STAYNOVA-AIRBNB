// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 8. Favoriler Modülü
const { favoriteController } = require('../../layers/03-presentation-controllers/08-favoriteController');

async function handleFavoriteRoutes(req, res, pathname) {
  if (pathname === '/api/favorites' && req.method === 'GET') {
    await favoriteController.listFavorites(req, res);
    return true;
  }
  if (pathname === '/api/favorites/toggle' && req.method === 'POST') {
    await favoriteController.toggleFavorite(req, res);
    return true;
  }
  return false;
}

module.exports = { handleFavoriteRoutes };
