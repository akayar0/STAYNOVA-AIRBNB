// backend/layers/03-presentation-controllers/05-paymentController.js — KATMAN 3: Ödeme Kontrolcü (1. Kişi - AA | AIR-52)
const { paymentService } = require('../02-business-logic-services/05-paymentService');
const { extractAuthUser } = require('../../middleware/authMiddleware');

const paymentController = {
  handleGetHistory(req) {
    const authUser = extractAuthUser(req);
    return paymentService.getFinancialHistory(authUser);
  }
};

module.exports = { paymentController };
