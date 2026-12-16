const { db } = require('../db');
const { verifyJwt } = require('../auth');

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 15 * 1024 * 1024) {
        reject(new Error('İstek boyutu çok büyük (maks. 15 MB).'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(new Error('Geçersiz JSON verisi.'));
      }
    });
    req.on('error', reject);
  });
}

function formatUser(u) {
  if (!u) return null;
  let preferences = {};
  try {
    preferences = JSON.parse(u.preferences_json || '{}');
  } catch (_) {}
  let hostAlerts = [];
  try {
    hostAlerts = JSON.parse(u.host_alerts_json || '[]');
    if (!Array.isArray(hostAlerts)) hostAlerts = [];
  } catch (_) {}
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    phone: u.phone || '',
    avatar: u.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=FF385C&color=fff`,
    bio: u.bio || '',
    city: u.city || '',
    preferences,
    hostAlerts,
    status: u.status,
    statusReason: u.status_reason || (preferences && preferences.statusReason) || '',
    createdAt: u.created_at
  };
}

function getAuthUser(req) {
  const authHeader = req.headers['authorization'] || '';
  if (!authHeader) return null;
  const verified = verifyJwt(authHeader);
  if (!verified.valid) return null;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(verified.payload.sub);
  if (!user || user.status === 'banned' || user.status === 'suspended') return null;
  return {
    ...formatUser(user),
    jwtHeader: verified.header,
    jwtPayload: verified.payload,
    token: verified.token
  };
}

module.exports = {
  sendJson,
  parseBody,
  formatUser,
  getAuthUser
};

