// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 4. Rezervasyon Yönetimi
const { reservationService } = require('../02-business-logic-services/04-reservationService');
const { sendJson, parseBody, getAuthUser } = require('../../middleware/authMiddleware');

const reservationController = {
  async listReservations(req, res, parsedUrl) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const result = reservationService.getReservationsForUser(authUser, parsedUrl.searchParams.get('mode'));
    sendJson(res, result.status, result.data);
  },

  async createReservation(req, res) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Rezervasyon yapmak için lütfen giriş yapınız.' });
    }
    const body = await parseBody(req);
    const result = reservationService.createReservationWithPayment(authUser, body);
    sendJson(res, result.status, result.data);
  },

  async updateStatus(req, res, id) {
    const authUser = getAuthUser(req);
    if (!authUser) {
      return sendJson(res, 401, { error: 'Yetkisiz erişim.' });
    }
    const body = await parseBody(req);
    const result = reservationService.updateReservationStatus(authUser, id, body);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { reservationController };

