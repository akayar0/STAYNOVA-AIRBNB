// backend/modules/04-rezervasyon-yonetimi/reservationRoutes.js — KATMAN 4: Rezervasyon Rotaları (1. Kişi - AA | AIR-50)
const { reservationController } = require('../../layers/03-presentation-controllers/04-reservationController');

async function handleReservationRoutes(req, pathname, method, parseBody, sendJson) {
  if (pathname === '/api/reservations/calculate' && method === 'POST') {
    const body = await parseBody(req);
    const result = reservationController.handleCalculate(req, body);
    sendJson(result.status, result.data);
    return true;
  }

  if (pathname === '/api/reservations' && method === 'GET') {
    const result = reservationController.handleList(req);
    sendJson(result.status, result.data);
    return true;
  }

  if (pathname === '/api/reservations' && method === 'POST') {
    const body = await parseBody(req);
    const result = reservationController.handleCreate(req, body);
    sendJson(result.status, result.data);
    return true;
  }

  const statusMatch = pathname.match(/^\/api\/reservations\/(\d+)\/status$/);
  if (statusMatch && method === 'PUT') {
    const body = await parseBody(req);
    const result = reservationController.handleUpdateStatus(req, Number(statusMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  return false;
}

module.exports = { handleReservationRoutes };
