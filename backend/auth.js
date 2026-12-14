const crypto = require('node:crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'staynova-super-secret-jwt-key-2026-hs256-secure';
const JWT_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7; // 7 gün

function base64UrlEncode(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buf.toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input) {
  let str = String(input).replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4 !== 0) {
    str += '=';
  }
  return Buffer.from(str, 'base64').toString('utf8');
}

/**
 * Şifreleme Algoritması: scrypt (N=16384, r=8, p=1) + 16 byte kriptografik salt
 */
function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return `scrypt$${salt}$${derivedKey}`;
}

function verifyPassword(plainPassword, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  const derivedBuffer = crypto.scryptSync(String(plainPassword), salt, 64);
  const originalBuffer = Buffer.from(originalHex, 'hex');
  if (derivedBuffer.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, originalBuffer);
}

/**
 * JWT (JSON Web Token) Oluşturma - HS256 (HMAC-SHA256)
 */
function signJwt(payload, expiresInSeconds = JWT_EXPIRES_IN_SECONDS) {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
    iss: 'staynova-auth-service'
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(signingInput)
    .digest();

  const encodedSignature = base64UrlEncode(signature);
  return `${signingInput}.${encodedSignature}`;
}

/**
 * JWT (JSON Web Token) Doğrulama ve Çözümleme
 */
function verifyJwt(token) {
  if (!token || typeof token !== 'string') {
    return { valid: false, error: 'Token bulunamadı.' };
  }
  const cleanToken = token.startsWith('Bearer ') ? token.slice(7).trim() : token.trim();
  const segments = cleanToken.split('.');
  if (segments.length !== 3) {
    return { valid: false, error: 'Geçersiz JWT formatı.' };
  }

  const [encodedHeader, encodedPayload, encodedSignature] = segments;
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', JWT_SECRET).update(signingInput).digest()
  );

  const sigBufA = Buffer.from(encodedSignature);
  const sigBufB = Buffer.from(expectedSig);
  if (sigBufA.length !== sigBufB.length || !crypto.timingSafeEqual(sigBufA, sigBufB)) {
    return { valid: false, error: 'JWT imzası doğrulanamadı.' };
  }

  try {
    const header = JSON.parse(base64UrlDecode(encodedHeader));
    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return { valid: false, error: 'Oturum süresi (JWT) dolmuş.' };
    }
    return { valid: true, header, payload, token: cleanToken };
  } catch (err) {
    return { valid: false, error: 'JWT içeriği çözümlenemedi.' };
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  signJwt,
  verifyJwt
};

