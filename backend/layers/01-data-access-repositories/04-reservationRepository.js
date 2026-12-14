// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 4. Rezervasyon Yönetimi
const { db } = require('../../db');

const reservationRepository = {
  findById(id) {
    return db.prepare('SELECT * FROM reservations WHERE id = ?').get(Number(id));
  },

  findAll() {
    return db.prepare('SELECT * FROM reservations ORDER BY created_at DESC').all();
  },

  findByHostId(hostId) {
    return db.prepare('SELECT * FROM reservations WHERE host_id = ? ORDER BY created_at DESC').all(Number(hostId));
  },

  findByGuestId(guestId) {
    return db.prepare('SELECT * FROM reservations WHERE guest_id = ? ORDER BY created_at DESC').all(Number(guestId));
  },

  createReservation(data) {
    const resInsert = db.prepare(`
      INSERT INTO reservations (
        reservation_code, listing_id, guest_id, host_id,
        check_in, check_out, nights, adults, children,
        nightly_breakdown_json, accommodation_total, cleaning_fee, service_fee, tax_amount,
        total_price, host_net_payout, status, cancellation_reason, refund_amount, guest_note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', 0, ?, ?)
    `).run(
      data.reservationCode,
      data.listingId,
      data.guestId,
      data.hostId,
      data.checkIn,
      data.checkOut,
      data.nights,
      data.adults,
      data.children,
      data.nightlyBreakdownJson,
      data.accommodationTotal,
      data.cleaningFee,
      data.serviceFee,
      data.taxAmount,
      data.totalPrice,
      data.hostNetPayout,
      data.status,
      data.guestNote,
      data.createdAt
    );
    return this.findById(resInsert.lastInsertRowid);
  },

  cancelReservation(id, { cancelReason, refundAmount, hostNetPayout }) {
    db.prepare(`
      UPDATE reservations
      SET status = 'cancelled', cancellation_reason = ?, refund_amount = ?, host_net_payout = ?
      WHERE id = ?
    `).run(cancelReason, refundAmount, hostNetPayout, Number(id));
    return this.findById(id);
  },

  updateStatus(id, status) {
    db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, Number(id));
    return this.findById(id);
  }
};

module.exports = { reservationRepository };

