// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 5. Ödeme Yönetimi
const { paymentRepository } = require('../01-data-access-repositories/05-paymentRepository');
const { listingRepository } = require('../01-data-access-repositories/02-listingRepository');
const { enrichListing, calculateDynamicPricing, enrichReservation } = require('../../services/pricingAndAvailabilityService');

const paymentService = {
  calculatePriceBreakdown(body) {
    const { listingId, checkIn, checkOut, adults, children } = body;
    const row = listingRepository.findById(listingId);
    if (!row) {
      return { status: 404, data: { error: 'İlan bulunamadı.' } };
    }
    const listing = enrichListing(row);
    const calc = calculateDynamicPricing(listing, checkIn, checkOut, adults, children);
    return { status: calc.valid ? 200 : 400, data: calc };
  },

  getFinancialHistory(authUser) {
    const reservations = paymentRepository.getAllReservationRows().map(enrichReservation);
    const guestTransactions = reservations.filter(r => r.guestId === authUser.id && r.payment);
    const hostTransactions = reservations.filter(r => r.hostId === authUser.id && r.payment);

    return {
      status: 200,
      data: {
        guestTransactions,
        hostTransactions,
        allTransactions: authUser.role === 'admin' ? reservations.filter(r => r.payment) : []
      }
    };
  }
};

module.exports = { paymentService };

