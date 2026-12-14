// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 4. Rezervasyon Yönetimi Modülü
const { reservationController } = require('../../layers/03-presentation-controllers/04-reservationController');

async function handleReservationRoutes(req, res, pathname, parsedUrl) {
  if (pathname === '/api/reservations' && req.method === 'GET') {
    await reservationController.listReservations(req, res, parsedUrl);
    return true;
  }
  if (pathname === '/api/reservations' && req.method === 'POST') {
    await reservationController.createReservation(req, res);
    return true;
  }
  if (pathname.startsWith('/api/reservations/') && pathname.endsWith('/status') && req.method === 'PUT') {
    const id = Number(pathname.split('/')[3]);
    await reservationController.updateStatus(req, res, id);
    return true;
  }
  return false;
}

module.exports = { handleReservationRoutes };
