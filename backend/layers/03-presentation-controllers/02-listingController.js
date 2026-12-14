// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 2. İlan Yönetimi
const { listingService } = require('../02-business-logic-services/02-listingService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const listingController = {
  async getDetail(req, res, id) {
    const result = listingService.getListingDetail(id);
    sendJson(res, result.status, result.data);
  },

  async create(req, res) {
    const authUser = getAuthUser(req);
    const body = await parseBody(req);
    const result = listingService.createListing(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async update(req, res, id) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = listingService.updateListing(authUser, id, body);
    sendJson(res, result.status, result.data);
  },

  async remove(req, res, id) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const result = listingService.deleteListing(authUser, id);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { listingController };

