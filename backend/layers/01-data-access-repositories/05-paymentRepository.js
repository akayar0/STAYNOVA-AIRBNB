// backend/layers/01-data-access-repositories/05-paymentRepository.js — KATMAN 1: Ödeme Veri Erişim (1. Kişi - AA | AIR-52)
const { db, syncReadableExports } = require('../../db');

const paymentRepository = {
  findById(id) {
    return db.prepare('SELECT * FROM payments WHERE id = ?').get(Number(id)) || null;
  },

  findByUser(userId, role) {
    if (role === 'admin') {
      return db.prepare(`
        SELECT p.*, r.reservation_code, r.check_in, r.check_out, r.nights, r.status AS reservation_status,
               l.title AS listing_title, g.name AS guest_name, h.name AS host_name
        FROM payments p
        LEFT JOIN reservations r ON r.id = p.reservation_id
        LEFT JOIN listings l ON l.id = r.listing_id
        LEFT JOIN users g ON g.id = p.guest_id
        LEFT JOIN users h ON h.id = p.host_id
        ORDER BY p.id DESC
      `).all();
    }
    return db.prepare(`
      SELECT p.*, r.reservation_code, r.check_in, r.check_out, r.nights, r.status AS reservation_status,
             l.title AS listing_title, g.name AS guest_name, h.name AS host_name
      FROM payments p
      LEFT JOIN reservations r ON r.id = p.reservation_id
      LEFT JOIN listings l ON l.id = r.listing_id
      LEFT JOIN users g ON g.id = p.guest_id
      LEFT JOIN users h ON h.id = p.host_id
      WHERE p.guest_id = ? OR p.host_id = ?
      ORDER BY p.id DESC
    `).all(Number(userId), Number(userId));
  },

  createPayment(data) {
    const stmt = db.prepare(`
      INSERT INTO payments (
        transaction_code, invoice_no, reservation_id, guest_id, host_id,
        amount, refunded_amount, host_payout, platform_commission, tax_amount,
        card_holder, card_masked, card_brand, installments, payment_status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
      data.transactionCode,
      data.invoiceNo,
      data.reservationId,
      data.guestId,
      data.hostId,
      data.amount,
      data.refundedAmount || 0,
      data.hostPayout,
      data.platformCommission,
      data.taxAmount,
      data.cardHolder,
      data.cardMasked,
      data.cardBrand || 'Mastercard',
      data.installments || 1,
      data.paymentStatus || 'paid',
      data.createdAt
    );

    syncReadableExports();
    return this.findById(info.lastInsertRowid);
  },

  markRefundedByReservation(reservationId, refundAmount) {
    db.prepare(`
      UPDATE payments
      SET payment_status = 'refunded', refunded_amount = ?
      WHERE reservation_id = ?
    `).run(Number(refundAmount) || 0, Number(reservationId));
    syncReadableExports();
  }
};

module.exports = { paymentRepository };
