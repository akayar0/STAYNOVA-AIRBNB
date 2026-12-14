// backend/layers/03-presentation-controllers/09-adminController.js — KATMAN 3: Admin Kontrolcü (2. Kişi - AU | AIR-23)
const { adminService } = require('../02-business-logic-services/09-adminService');
const { requireRole } = require('../../middleware/authMiddleware');

const adminController = {
  handleGetDashboard(req) {
    const check = requireRole(req, ['admin']);
    if (!check.authorized) return { status: check.status, data: { error: check.error } };
    return adminService.getDashboardData();
  },

  handleUpdateUser(req, userId, body) {
    const check = requireRole(req, ['admin']);
    if (!check.authorized) return { status: check.status, data: { error: check.error } };
    return adminService.updateUserByAdmin(userId, body);
  },

  handleModerateListing(req, listingId, body) {
    const check = requireRole(req, ['admin']);
    if (!check.authorized) return { status: check.status, data: { error: check.error } };
    return adminService.moderateListing(listingId, body);
  },

  handleModerateReservation(req, reservationId, body) {
    const check = requireRole(req, ['admin']);
    if (!check.authorized) return { status: check.status, data: { error: check.error } };
    return adminService.moderateReservation(check.user, reservationId, body);
  },

  handleModerateReview(req, reviewId, body) {
    const check = requireRole(req, ['admin']);
    if (!check.authorized) return { status: check.status, data: { error: check.error } };
    return adminService.moderateReview(reviewId, body);
  }
};

module.exports = { adminController };
