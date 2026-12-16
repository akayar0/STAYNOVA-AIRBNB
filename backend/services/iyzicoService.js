// StayNova - iyzico Sandbox (Test) Ödeme & İade Servisi (Sıfır Harici Paket - Native Node crypto + fetch)
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

let _envLoaded = false;

function loadDotEnvIfNeeded() {
  if (_envLoaded) return;
  _envLoaded = true;
  if (process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY) return;

  const candidates = [
    path.resolve(__dirname, '..', '..', '.env'),
    path.resolve(__dirname, '..', '..', '.env.local'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '.env.local')
  ];

  for (const envFile of candidates) {
    try {
      if (!fs.existsSync(envFile)) continue;
      const raw = fs.readFileSync(envFile, 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (key && !process.env[key]) {
          process.env[key] = val;
        }
      }
    } catch (_) {}
  }
}

function getIyzicoConfig() {
  loadDotEnvIfNeeded();
  const apiKey = String(process.env.IYZICO_API_KEY || '').trim();
  const secretKey = String(process.env.IYZICO_SECRET_KEY || '').trim();
  const baseUrl = String(process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com').trim().replace(/\/+$/, '');
  const configured = Boolean(apiKey && secretKey);
  const isSandbox = baseUrl.includes('sandbox') || apiKey.startsWith('sandbox-');
  return {
    configured,
    apiKey,
    secretKey,
    baseUrl,
    mode: configured ? (isSandbox ? 'sandbox' : 'live') : 'unconfigured'
  };
}

function buildIyzwsV2Header(uriPath, requestBodyString, apiKey, secretKey) {
  const randomKey = `${Date.now()}${crypto.randomBytes(6).toString('hex')}`;
  const payload = `${randomKey}${uriPath}${requestBodyString}`;
  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(payload, 'utf8')
    .digest('hex');
  const authRaw = `apiKey:${apiKey}&randomKey:${randomKey}&signature:${signature}`;
  const authBase64 = Buffer.from(authRaw, 'utf8').toString('base64');
  return {
    authorization: `IYZWSv2 ${authBase64}`,
    randomKey
  };
}

async function iyzicoPost(uriPath, bodyObj) {
  const cfg = getIyzicoConfig();
  if (!cfg.configured) {
    return {
      status: 'failure',
      errorCode: 'NOT_CONFIGURED',
      errorMessage: 'iyzico API anahtarları (.env veya Vercel Environment Variables) henüz tanımlı değil.'
    };
  }
  const bodyStr = JSON.stringify(bodyObj);
  const { authorization, randomKey } = buildIyzwsV2Header(uriPath, bodyStr, cfg.apiKey, cfg.secretKey);

  const response = await fetch(`${cfg.baseUrl}${uriPath}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': authorization,
      'x-iyzi-rnd': randomKey
    },
    body: bodyStr
  });

  const data = await response.json().catch(() => ({}));
  return data;
}

function normalizeExpiry(expiryStr) {
  const cleaned = String(expiryStr || '12/30').replace(/\s+/g, '');
  const parts = cleaned.split(/[\/\-]/);
  let month = String(parts[0] || '12').padStart(2, '0').slice(0, 2);
  let year = String(parts[1] || '2030');
  if (year.length === 2) year = `20${year}`;
  if (!/^(0[1-9]|1[0-2])$/.test(month)) month = '12';
  if (!/^\d{4}$/.test(year)) year = '2030';
  return { expireMonth: month, expireYear: year };
}

function splitFullName(fullName) {
  const clean = String(fullName || 'StayNova Misafir').replace(/\(.*?\)/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { name: 'StayNova', surname: 'Misafir' };
  if (parts.length === 1) return { name: parts[0], surname: 'Misafir' };
  return {
    name: parts.slice(0, -1).join(' '),
    surname: parts[parts.length - 1]
  };
}

function normalizeClientIp(rawIp) {
  const ip = String(rawIp || '').split(',')[0].trim();
  if (!ip || ip === '::1' || ip.startsWith('127.') || ip.includes(':')) {
    return '85.34.78.112';
  }
  return ip;
}

function normalizeGsm(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D+/g, '');
  if (digits.length >= 10) {
    return `+90${digits.slice(-10)}`;
  }
  return '+905350000000';
}

function mapCardBrand(cardAssociation, cardFamily, cardNumber) {
  const assoc = String(cardAssociation || '').toUpperCase();
  const fam = String(cardFamily || '').trim();
  let scheme = 'Kart';
  if (assoc.includes('VISA') || String(cardNumber).startsWith('4')) scheme = 'Visa';
  else if (assoc.includes('MASTER') || String(cardNumber).startsWith('5')) scheme = 'Mastercard';
  else if (assoc.includes('AMEX') || String(cardNumber).startsWith('3')) scheme = 'Amex';
  else if (assoc.includes('TROY')) scheme = 'Troy';
  return fam ? `${scheme} (${fam})` : scheme;
}

async function createSandboxPayment(params = {}) {
  const amountNum = Math.max(1, Number(params.amount || 0));
  const priceStr = amountNum.toFixed(2);
  const cardNumber = String(params.cardNumber || '').replace(/\D+/g, '');
  const cvc = String(params.cvv || params.cvc || '123').replace(/\D+/g, '').slice(0, 4) || '123';
  const { expireMonth, expireYear } = normalizeExpiry(params.expiry);
  const installment = [1, 2, 3, 6, 9, 12].includes(Number(params.installments)) ? Number(params.installments) : 1;
  const conversationId = `STN-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const { name, surname } = splitFullName(params.buyerName || params.cardHolder);
  const buyerEmail = String(params.buyerEmail || 'misafir@staynova.com').trim();
  const buyerCity = String(params.buyerCity || 'Istanbul').trim() || 'Istanbul';
  const buyerId = `BY-${params.buyerId || '1'}`;
  const clientIp = normalizeClientIp(params.clientIp);
  const itemName = String(params.listingTitle || 'StayNova Konaklama Rezervasyonu').slice(0, 120);

  const payload = {
    locale: 'tr',
    conversationId,
    price: priceStr,
    paidPrice: priceStr,
    currency: 'TRY',
    installment,
    basketId: `B-${params.listingId || '1'}-${Date.now()}`,
    paymentChannel: 'WEB',
    paymentGroup: 'PRODUCT',
    paymentCard: {
      cardHolderName: String(params.cardHolder || `${name} ${surname}`).trim(),
      cardNumber,
      expireMonth,
      expireYear,
      cvc,
      registerCard: 0
    },
    buyer: {
      id: buyerId,
      name,
      surname,
      gsmNumber: normalizeGsm(params.buyerPhone),
      email: buyerEmail,
      identityNumber: '74300864791',
      lastLoginDate: '2026-12-16 12:00:00',
      registrationDate: '2026-01-10 10:00:00',
      registrationAddress: `${buyerCity}, Turkiye`,
      ip: clientIp,
      city: buyerCity,
      country: 'Turkey',
      zipCode: '34000'
    },
    shippingAddress: {
      contactName: `${name} ${surname}`,
      city: buyerCity,
      country: 'Turkey',
      address: `${buyerCity}, Turkiye`,
      zipCode: '34000'
    },
    billingAddress: {
      contactName: `${name} ${surname}`,
      city: buyerCity,
      country: 'Turkey',
      address: `${buyerCity}, Turkiye`,
      zipCode: '34000'
    },
    basketItems: [
      {
        id: `LST-${params.listingId || '1'}`,
        name: itemName,
        category1: 'Konaklama',
        category2: String(params.listingCategory || 'Otel ve Airbnb').slice(0, 60),
        itemType: 'VIRTUAL',
        price: priceStr
      }
    ]
  };

  const result = await iyzicoPost('/payment/auth', payload);

  if (result && result.status === 'success') {
    const firstItem = Array.isArray(result.itemTransactions) && result.itemTransactions[0]
      ? result.itemTransactions[0]
      : {};
    const bin = String(result.binNumber || cardNumber.slice(0, 6) || '552608');
    const last4 = String(result.lastFourDigits || cardNumber.slice(-4) || '0006');
    const cardBrand = mapCardBrand(result.cardAssociation, result.cardFamily, cardNumber);

    return {
      ok: true,
      provider: 'iyzico-sandbox',
      conversationId: result.conversationId || conversationId,
      paymentId: String(result.paymentId || ''),
      paymentTransactionId: String(firstItem.paymentTransactionId || ''),
      transactionCode: `IYZ-${result.paymentId}`,
      paidPrice: Number(result.paidPrice || amountNum),
      installment: Number(result.installment || installment),
      cardBrand,
      cardAssociation: result.cardAssociation || '',
      cardFamily: result.cardFamily || '',
      binNumber: bin,
      lastFourDigits: last4,
      cardMasked: `${bin.slice(0, 4)} **** **** ${last4}`,
      fraudStatus: result.fraudStatus,
      hostReference: result.hostReference || ''
    };
  }

  return {
    ok: false,
    provider: 'iyzico-sandbox',
    conversationId,
    errorCode: (result && result.errorCode) || 'IYZICO_ERROR',
    errorMessage: (result && result.errorMessage) || 'iyzico Sandbox provizyonu başarısız oldu.'
  };
}

async function cancelOrRefundSandboxPayment(params = {}) {
  const paymentId = String(params.paymentId || '').trim();
  const paymentTransactionId = String(params.paymentTransactionId || '').trim();
  const refundAmount = Number(params.refundAmount || 0);
  const fullAmount = Number(params.fullAmount || refundAmount);
  const clientIp = normalizeClientIp(params.clientIp);
  const conversationId = `STN-REF-${Date.now()}`;

  if (!paymentId && !paymentTransactionId) {
    return {
      ok: false,
      provider: 'iyzico-sandbox',
      errorCode: 'MISSING_ID',
      errorMessage: 'iyzico işlem kimliği bulunamadı.'
    };
  }

  const isPartial = Boolean(paymentTransactionId && refundAmount > 0 && fullAmount > 0 && refundAmount < fullAmount);

  // Tam iptalde önce /payment/cancel dene (aynı gün anında iptal)
  if (!isPartial && paymentId) {
    const cancelRes = await iyzicoPost('/payment/cancel', {
      locale: 'tr',
      conversationId,
      paymentId,
      ip: clientIp
    });
    if (cancelRes && cancelRes.status === 'success') {
      return {
        ok: true,
        provider: 'iyzico-sandbox',
        action: 'cancel',
        paymentId: String(cancelRes.paymentId || paymentId),
        refundAmount: Number(cancelRes.price || fullAmount),
        conversationId
      };
    }
    // Eğer gün sonu geçtiyse veya cancel desteklenmiyorsa ve paymentTransactionId varsa /payment/refund'a düş
    if (!paymentTransactionId) {
      return {
        ok: false,
        provider: 'iyzico-sandbox',
        action: 'cancel',
        errorCode: (cancelRes && cancelRes.errorCode) || 'CANCEL_FAILED',
        errorMessage: (cancelRes && cancelRes.errorMessage) || 'iyzico iptal işlemi başarısız oldu.'
      };
    }
  }

  if (paymentTransactionId) {
    const refundRes = await iyzicoPost('/payment/refund', {
      locale: 'tr',
      conversationId,
      paymentTransactionId,
      price: Math.max(0.01, refundAmount || fullAmount).toFixed(2),
      currency: 'TRY',
      ip: clientIp
    });
    if (refundRes && refundRes.status === 'success') {
      return {
        ok: true,
        provider: 'iyzico-sandbox',
        action: 'refund',
        paymentId: String(refundRes.paymentId || paymentId),
        paymentTransactionId: String(refundRes.paymentTransactionId || paymentTransactionId),
        refundAmount: Number(refundRes.price || refundAmount || fullAmount),
        conversationId
      };
    }
    return {
      ok: false,
      provider: 'iyzico-sandbox',
      action: 'refund',
      errorCode: (refundRes && refundRes.errorCode) || 'REFUND_FAILED',
      errorMessage: (refundRes && refundRes.errorMessage) || 'iyzico iade işlemi başarısız oldu.'
    };
  }

  return {
    ok: false,
    provider: 'iyzico-sandbox',
    errorCode: 'REFUND_UNAVAILABLE',
    errorMessage: 'İade işlemi başlatılamadı.'
  };
}

module.exports = {
  getIyzicoConfig,
  createSandboxPayment,
  cancelOrRefundSandboxPayment
};
