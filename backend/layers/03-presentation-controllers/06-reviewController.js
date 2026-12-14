// backend/layers/03-presentation-controllers/06-reviewController.js — KATMAN 3: Yorum Kontrolcü (2. Kişi - AU | AIR-54)
const { reviewService } = require('../02-business-logic-services/06-reviewService');
const { extractAuthUser } = require('../../middleware/authMiddleware');

const reviewController = {
  handleGetByListing(listingId) {
    return reviewService.getListingReviews(listingId);
  },

  handleSubmit(req, body) {
    const authUser = extractAuthUser(req);
    return reviewService.submitReview(authUser, body);
  },

  handleReply(req, reviewId, body) {
    const authUser = extractAuthUser(req);
    return reviewService.replyReview(authUser, reviewId, body);
  },

  handleReport(req, reviewId, body) {
    const authUser = extractAuthUser(req);
    return reviewService.reportReview(authUser, reviewId, body);
  }
};

module.exports = { reviewController };
