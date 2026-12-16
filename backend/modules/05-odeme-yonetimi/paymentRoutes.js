// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 5. Ödeme Yönetimi Modülü
const { paymentController } = require('../../layers/03-presentation-controllers/05-paymentController');

async function handlePaymentRoutes(req, res, pathname) {
  if (pathname === '/api/reservations/calculate' && req.method === 'POST') {
    await paymentController.calculatePrice(req, res);
    return true;
  }
  if (pathname === '/api/payments' && req.method === 'GET') {
    await paymentController.listPayments(req, res);
    return true;
  }
  if (pathname === '/api/iyzico/status' && req.method === 'GET') {
    await paymentController.iyzicoStatus(req, res);
    return true;
  }
  if (pathname === '/api/iyzico/pay' && req.method === 'POST') {
    await paymentController.iyzicoPay(req, res);
    return true;
  }
  if (pathname === '/api/iyzico/refund' && req.method === 'POST') {
    await paymentController.iyzicoRefund(req, res);
    return true;
  }
  return false;
}

module.exports = { handlePaymentRoutes };
