// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 8. Favoriler
const { favoriteService } = require('../02-business-logic-services/08-favoriteService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const favoriteController = {
  async listFavorites(req, res) {
    const authUser = getAuthUser(req);
    const result = favoriteService.getFavorites(authUser);
    sendJson(res, result.status, result.data);
  },

  async toggleFavorite(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Favorilere eklemek için giriş yapınız.' });
    }
    const body = await parseBody(req);
    const result = favoriteService.toggleFavorite(authUser, body);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { favoriteController };

