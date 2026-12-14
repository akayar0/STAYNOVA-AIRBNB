// backend/layers/03-presentation-controllers/08-favoriteController.js — KATMAN 3: Favoriler Kontrolcü (2. Kişi - AU | AIR-22)
const { favoriteService } = require('../02-business-logic-services/08-favoriteService');
const { extractAuthUser } = require('../../middleware/authMiddleware');

const favoriteController = {
  handleList(req) {
    const authUser = extractAuthUser(req);
    return favoriteService.getFavorites(authUser);
  },

  handleToggle(req, body) {
    const authUser = extractAuthUser(req);
    return favoriteService.toggleFavorite(authUser, body);
  }
};

module.exports = { favoriteController };
