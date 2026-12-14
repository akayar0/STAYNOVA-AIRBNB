const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const { initDb } = require('./backend/db');
const { PORT, PUBLIC_DIR, MIME_TYPES } = require('./backend/config/constants');
const { sendJson } = require('./backend/middleware/authMiddleware');

// 9 Ana Modülün Ayrı Dizinlerdeki Route Yöneticileri
const { handleUserRoutes } = require('./backend/modules/01-kullanici-yonetimi/userRoutes');
const { handleListingManageRoutes } = require('./backend/modules/02-ilan-yonetimi/listingManageRoutes');
const { handleSearchRoutes } = require('./backend/modules/03-arama-ve-filtreleme/searchRoutes');
const { handleReservationRoutes } = require('./backend/modules/04-rezervasyon-yonetimi/reservationRoutes');
const { handlePaymentRoutes } = require('./backend/modules/05-odeme-yonetimi/paymentRoutes');
const { handleReviewRoutes } = require('./backend/modules/06-degerlendirme-ve-yorum/reviewRoutes');
const { handleMessageRoutes } = require('./backend/modules/07-mesajlasma/messageRoutes');
const { handleFavoriteRoutes } = require('./backend/modules/08-favoriler/favoriteRoutes');
const { handleAdminRoutes } = require('./backend/modules/09-admin-yonetimi/adminRoutes');

initDb();

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    // 1. Kullanıcı Yönetimi Modülü (/api/auth/*, /api/users/*)
    if (await handleUserRoutes(req, res, pathname)) return;

    // 3. Arama ve Filtreleme Modülü (GET /api/listings)
    if (await handleSearchRoutes(req, res, pathname, parsedUrl)) return;

    // 2. İlan Yönetimi Modülü (/api/listings/:id, POST/PUT/DELETE /api/listings)
    if (await handleListingManageRoutes(req, res, pathname)) return;

    // 5. Ödeme Yönetimi Modülü (/api/reservations/calculate, /api/payments)
    if (await handlePaymentRoutes(req, res, pathname)) return;

    // 4. Rezervasyon Yönetimi Modülü (/api/reservations/*)
    if (await handleReservationRoutes(req, res, pathname, parsedUrl)) return;

    // 6. Değerlendirme ve Yorum Modülü (/api/reviews/*)
    if (await handleReviewRoutes(req, res, pathname)) return;

    // 7. Mesajlaşma Modülü (/api/messages/*)
    if (await handleMessageRoutes(req, res, pathname)) return;

    // 8. Favoriler Modülü (/api/favorites/*)
    if (await handleFavoriteRoutes(req, res, pathname)) return;

    // 9. Admin Yönetimi Modülü (/api/admin/*)
    if (await handleAdminRoutes(req, res, pathname)) return;

    // Gizli Admin Yönetim Sayfası Yönlendirmesi (/yonetim-paneli veya /admin.html)
    if (pathname === '/yonetim-paneli' || pathname === '/admin' || pathname === '/admin.html') {
      const adminHtml = path.join(PUBLIC_DIR, 'admin.html');
      if (fs.existsSync(adminHtml)) {
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        });
        fs.createReadStream(adminHtml).pipe(res);
        return;
      }
    }

    // Statik Dosya Sunucusu (public/)
    const safePath = pathname === '/' ? '/index.html' : pathname;
    const filePath = path.join(PUBLIC_DIR, path.normalize(safePath).replace(/^(\.\.[\/\\])+/, ''));

    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      });
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    // SPA Fallback
    const indexHtml = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(indexHtml)) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      });
      fs.createReadStream(indexHtml).pipe(res);
      return;
    }

    sendJson(res, 404, { error: 'Sayfa bulunamadı.' });
  } catch (err) {
    console.error('Server Hatası:', err);
    sendJson(res, 500, { error: err.message || 'Sunucu içi hata oluştu.' });
  }
});

server.listen(PORT, () => {
  console.log(`========================================================================`);
  console.log(`  StayNova Otel ve Airbnb Rezervasyon Takip Sistemi Çalışıyor!`);
  console.log(`  Ana Site Adresi : http://localhost:${PORT}`);
  console.log(`  Gizli Admin URL : http://localhost:${PORT}/yonetim-paneli`);
  console.log(`  Modüler Yapı    : backend/modules/01..09 & public/js/modules/01..09`);
  console.log(`========================================================================`);
});
