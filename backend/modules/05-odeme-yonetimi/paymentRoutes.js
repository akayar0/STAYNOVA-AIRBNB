// backend/modules/05-odeme-yonetimi/paymentRoutes.js — KATMAN 4: Ödeme & Finans Rotaları (1. Kişi - AA | AIR-52)
const { paymentController } = require('../../layers/03-presentation-controllers/05-paymentController');

async function handlePaymentRoutes(req, pathname, method, parseBody, sendJson) {
  if (pathname === '/api/payments' && method === 'GET') {
    const result = paymentController.handleGetHistory(req);
    sendJson(result.status, result.data);
    return true;
  }

  return false;
}

module.exports = { handlePaymentRoutes };
