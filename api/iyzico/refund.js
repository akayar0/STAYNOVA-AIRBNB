// Vercel Serverless Function: POST /api/iyzico/refund
const { cancelOrRefundSandboxPayment } = require('../../backend/services/iyzicoService');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Yalnızca POST isteği desteklenir.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const clientIp = req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '';
    const result = await cancelOrRefundSandboxPayment({ ...body, clientIp });

    if (result.ok) {
      return res.status(200).json(result);
    }
    const status = result.errorCode === 'NOT_CONFIGURED' ? 503 : 400;
    return res.status(status).json({
      ...result,
      error: result.errorMessage || 'iyzico iade işlemi gerçekleştirilemedi.'
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      provider: 'iyzico-sandbox',
      error: `iyzico Sandbox iade isteği başarısız: ${err.message}`
    });
  }
};
