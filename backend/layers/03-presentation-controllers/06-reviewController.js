// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 6. Değerlendirme ve Yorum
const { reviewService } = require('../02-business-logic-services/06-reviewService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const reviewController = {
  async createReview(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yorum yapmak için giriş yapmalısınız.' });
    }
    const body = await parseBody(req);
    const result = reviewService.submitReview(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async replyToReview(req, res, reviewId) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = reviewService.replyToReview(reviewId, body);
    sendJson(res, result.status, result.data);
  },

  async reportReview(req, res, reviewId) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = reviewService.reportReview(reviewId, body);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { reviewController };

