// backend/layers/02-business-logic-services/05-paymentService.js — KATMAN 2: Ödeme & Finans İş Mantığı (1. Kişi - AA | AIR-52)
const { paymentRepository } = require('../01-data-access-repositories/05-paymentRepository');

function formatPayment(p) {
  return {
    id: p.id,
    transactionCode: p.transaction_code,
    invoiceNo: p.invoice_no,
    reservationId: p.reservation_id,
    reservationCode: p.reservation_code || '',
    listingTitle: p.listing_title || 'Konaklama',
    guestId: p.guest_id,
    guestName: p.guest_name || 'Misafir',
    hostId: p.host_id,
    hostName: p.host_name || 'Ev Sahibi',
    checkIn: p.check_in || '',
    checkOut: p.check_out || '',
    nights: p.nights || 1,
    amount: p.amount,
    refundedAmount: p.refunded_amount || 0,
    hostPayout: p.host_payout,
    platformCommission: p.platform_commission,
    taxAmount: p.tax_amount,
    cardHolder: p.card_holder,
    cardMasked: p.card_masked,
    cardBrand: p.card_brand,
    installments: p.installments,
    paymentStatus: p.payment_status,
    createdAt: p.created_at
  };
}

const paymentService = {
  getFinancialHistory(authUser) {
    if (!authUser) {
      return { status: 401, data: { error: 'Finansal geçmişi görüntülemek için giriş yapmanız gerekmektedir.' } };
    }
    const all = paymentRepository.findByUser(authUser.id, authUser.role).map(formatPayment);
    const guestPayments = all.filter(p => p.guestId === authUser.id);
    const hostEarnings = all.filter(p => p.hostId === authUser.id);

    const totalSpent = guestPayments
      .filter(p => p.paymentStatus === 'paid')
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);

    const totalEarned = hostEarnings
      .filter(p => p.paymentStatus === 'paid')
      .reduce((acc, p) => acc + Number(p.hostPayout || 0), 0);

    return {
      status: 200,
      data: {
        payments: all,
        guestPayments,
        hostEarnings,
        summary: {
          totalSpent,
          totalEarned,
          paidHostCount: hostEarnings.filter(p => p.paymentStatus === 'paid').length,
          paidGuestCount: guestPayments.filter(p => p.paymentStatus === 'paid').length
        }
      }
    };
  }
};

module.exports = { paymentService };
