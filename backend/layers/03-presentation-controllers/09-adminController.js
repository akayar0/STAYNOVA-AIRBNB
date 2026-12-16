// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 9. Admin Yönetimi
const { adminService } = require('../02-business-logic-services/09-adminService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const adminController = {
  async getDashboard(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin') {
      return sendJson(res, 403, { error: 'Bu ekrana yalnızca Sistem Yöneticisi (Admin) erişebilir.' });
    }
    const result = adminService.getDashboardData();
    sendJson(res, result.status, result.data);
  },

  async updateUser(req, res, targetId) {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin') {
      return sendJson(res, 403, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = adminService.updateUserByAdmin(targetId, body);
    sendJson(res, result.status, result.data);
  },

  async moderateListing(req, res, listingId) {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin') {
      return sendJson(res, 403, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = adminService.moderateListingByAdmin(listingId, body);
    sendJson(res, result.status, result.data);
  },

  async moderateReview(req, res, reviewId) {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin') {
      return sendJson(res, 403, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = adminService.moderateReviewByAdmin(reviewId, body);
    sendJson(res, result.status, result.data);
  },

  async enforceListingQuality(req, res, listingId) {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin') {
      return sendJson(res, 403, { error: 'Yetkisiz erişim.' });
    }
    const result = adminService.triggerListingQualityEnforcement(listingId);
    sendJson(res, result.status, result.data);
  },

  async executeListingQualityAction(req, res, listingId) {
    const authUser = getAuthUser(req);
    if (!authUser || authUser.role !== 'admin') {
      return sendJson(res, 403, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = adminService.executeListingQualityAction(listingId, body);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { adminController };

