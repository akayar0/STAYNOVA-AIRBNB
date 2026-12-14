// backend/layers/03-presentation-controllers/04-reservationController.js — KATMAN 3: Rezervasyon Kontrolcü (1. Kişi - AA | AIR-50)
const { reservationService } = require('../02-business-logic-services/04-reservationService');
const { extractAuthUser } = require('../../middleware/authMiddleware');

const reservationController = {
  handleCalculate(req, body) {
    return reservationService.calculateQuote(body);
  },

  handleList(req) {
    const authUser = extractAuthUser(req);
    return reservationService.listUserReservations(authUser);
  },

  handleCreate(req, body) {
    const authUser = extractAuthUser(req);
    return reservationService.createReservation(authUser, body);
  },

  handleUpdateStatus(req, reservationId, body) {
    const authUser = extractAuthUser(req);
    return reservationService.updateReservationStatus(authUser, reservationId, body);
  }
};

module.exports = { reservationController };
