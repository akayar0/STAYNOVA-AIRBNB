// backend/layers/01-data-access-repositories/04-reservationRepository.js — KATMAN 1: Rezervasyon Veri Erişim (1. Kişi - AA | AIR-50)
const { db, syncReadableExports } = require('../../db');

const reservationRepository = {
  findById(id) {
    return db.prepare('SELECT * FROM reservations WHERE id = ?').get(Number(id)) || null;
  },

  findByUser(userId, role) {
    if (role === 'admin') {
      return db.prepare(`
        SELECT r.*, l.title AS listing_title, l.city AS listing_city, l.district AS listing_district,
               l.photos_json AS listing_photos_json,
               g.name AS guest_name, g.email AS guest_email,
               h.name AS host_name, h.email AS host_email
        FROM reservations r
        LEFT JOIN listings l ON l.id = r.listing_id
        LEFT JOIN users g ON g.id = r.guest_id
        LEFT JOIN users h ON h.id = r.host_id
        ORDER BY r.id DESC
      `).all();
    }
    return db.prepare(`
      SELECT r.*, l.title AS listing_title, l.city AS listing_city, l.district AS listing_district,
             l.photos_json AS listing_photos_json,
             g.name AS guest_name, g.email AS guest_email,
             h.name AS host_name, h.email AS host_email
      FROM reservations r
      LEFT JOIN listings l ON l.id = r.listing_id
      LEFT JOIN users g ON g.id = r.guest_id
      LEFT JOIN users h ON h.id = r.host_id
      WHERE r.guest_id = ? OR r.host_id = ?
      ORDER BY r.id DESC
    `).all(Number(userId), Number(userId));
  },

  createReservation(data) {
    const stmt = db.prepare(`
      INSERT INTO reservations (
        reservation_code, listing_id, guest_id, host_id,
        check_in, check_out, nights, adults, children,
        nightly_breakdown_json, accommodation_total, cleaning_fee,
        service_fee, tax_amount, total_price, host_net_payout,
        status, guest_note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const info = stmt.run(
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
      data.guestNote || '',
      data.createdAt
    );

    syncReadableExports();
    return this.findById(info.lastInsertRowid);
  },

  updateStatus(id, { status, cancellationReason = '', refundAmount = 0 }) {
    db.prepare(`
      UPDATE reservations
      SET status = ?, cancellation_reason = ?, refund_amount = ?
      WHERE id = ?
    `).run(status, cancellationReason, refundAmount, Number(id));
    syncReadableExports();
    return this.findById(id);
  }
};

module.exports = { reservationRepository };
