// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 5. Ödeme Yönetimi
const { paymentService } = require('../02-business-logic-services/05-paymentService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const paymentController = {
  async calculatePrice(req, res) {
    const body = await parseBody(req);
    const result = paymentService.calculatePriceBreakdown(body);
    sendJson(res, result.status, result.data);
  },

  async listPayments(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const result = paymentService.getFinancialHistory(authUser);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { paymentController };

