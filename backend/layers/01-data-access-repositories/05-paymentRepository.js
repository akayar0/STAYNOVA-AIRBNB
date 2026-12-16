// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 5. Ödeme Yönetimi
const { db } = require('../../db');

const paymentRepository = {
  createPayment(data) {
    db.prepare(`
      INSERT INTO payments (
        transaction_code, invoice_no, reservation_id, guest_id, host_id,
        amount, refunded_amount, host_payout, platform_commission, tax_amount,
        card_holder, card_masked, card_brand, installments, payment_status,
        iyzico_payment_id, iyzico_transaction_id, payment_provider, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?, ?)
    `).run(
      data.transactionCode,
      data.invoiceNo,
      data.reservationId,
      data.guestId,
      data.hostId,
      data.amount,
      data.hostPayout,
      data.platformCommission,
      data.taxAmount,
      data.cardHolder,
      data.cardMasked,
      data.cardBrand,
      data.installments,
      data.iyzicoPaymentId || '',
      data.iyzicoTransactionId || '',
      data.paymentProvider || 'staynova',
      data.createdAt
    );
  },

  refundPaymentByReservationId(reservationId, { refundAmount, hostPayout }) {
    db.prepare(`
      UPDATE payments
      SET payment_status = 'refunded', refunded_amount = ?, host_payout = ?
      WHERE reservation_id = ?
    `).run(refundAmount, hostPayout, Number(reservationId));
  },

  getAllReservationRows() {
    return db.prepare('SELECT * FROM reservations ORDER BY created_at DESC').all();
  }
};

module.exports = { paymentRepository };

