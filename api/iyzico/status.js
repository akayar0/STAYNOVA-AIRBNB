// Vercel Serverless Function: GET /api/iyzico/status
const { getIyzicoConfig } = require('../../backend/services/iyzicoService');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  const cfg = getIyzicoConfig();
  return res.status(200).json({
    configured: cfg.configured,
    mode: cfg.mode,
    provider: 'iyzico-sandbox'
  });
};
