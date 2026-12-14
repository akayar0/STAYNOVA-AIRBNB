// backend/modules/09-admin-yonetimi/adminRoutes.js — KATMAN 4: Admin Moderasyon & İstatistik Rotaları (2. Kişi - AU | AIR-23)
const { adminController } = require('../../layers/03-presentation-controllers/09-adminController');

async function handleAdminRoutes(req, pathname, method, parseBody, sendJson) {
  if (pathname === '/api/admin/dashboard' && method === 'GET') {
    const result = adminController.handleGetDashboard(req);
    sendJson(result.status, result.data);
    return true;
  }

  const userMatch = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
  if (userMatch && method === 'PUT') {
    const body = await parseBody(req);
    const result = adminController.handleUpdateUser(req, Number(userMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  const listingMatch = pathname.match(/^\/api\/admin\/listings\/(\d+)$/);
  if (listingMatch && method === 'PUT') {
    const body = await parseBody(req);
    const result = adminController.handleModerateListing(req, Number(listingMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  const resMatch = pathname.match(/^\/api\/admin\/reservations\/(\d+)$/);
  if (resMatch && method === 'PUT') {
    const body = await parseBody(req);
    const result = adminController.handleModerateReservation(req, Number(resMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  const revMatch = pathname.match(/^\/api\/admin\/reviews\/(\d+)$/);
  if (revMatch && method === 'PUT') {
    const body = await parseBody(req);
    const result = adminController.handleModerateReview(req, Number(revMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  return false;
}

module.exports = { handleAdminRoutes };
