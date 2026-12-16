// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 5. Ödeme Yönetimi
const { paymentService } = require('../02-business-logic-services/05-paymentService');
const { getIyzicoConfig, createSandboxPayment, cancelOrRefundSandboxPayment } = require('../../services/iyzicoService');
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
  },

  async iyzicoStatus(req, res) {
    const cfg = getIyzicoConfig();
    sendJson(res, 200, {
      configured: cfg.configured,
      mode: cfg.mode,
      provider: 'iyzico-sandbox'
    });
  },

  async iyzicoPay(req, res) {
    try {
      const body = await parseBody(req);
      const clientIp = req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '';
      const result = await createSandboxPayment({ ...body, clientIp });
      if (result.ok) {
        return sendJson(res, 200, result);
      }
      const status = result.errorCode === 'NOT_CONFIGURED' ? 503 : 402;
      return sendJson(res, status, {
        ...result,
        error: result.errorMessage || 'iyzico ödemesi reddedildi.'
      });
    } catch (err) {
      return sendJson(res, 502, {
        ok: false,
        provider: 'iyzico-sandbox',
        error: `iyzico Sandbox sunucusuna ulaşılamadı: ${err.message}`
      });
    }
  },

  async iyzicoRefund(req, res) {
    try {
      const body = await parseBody(req);
      const clientIp = req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '';
      const result = await cancelOrRefundSandboxPayment({ ...body, clientIp });
      if (result.ok) {
        return sendJson(res, 200, result);
      }
      const status = result.errorCode === 'NOT_CONFIGURED' ? 503 : 400;
      return sendJson(res, status, {
        ...result,
        error: result.errorMessage || 'iyzico iade işlemi gerçekleştirilemedi.'
      });
    } catch (err) {
      return sendJson(res, 502, {
        ok: false,
        provider: 'iyzico-sandbox',
        error: `iyzico Sandbox iade isteği başarısız: ${err.message}`
      });
    }
  }
};

module.exports = { paymentController };

