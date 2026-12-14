// backend/layers/01-data-access-repositories/06-reviewRepository.js — KATMAN 1: Yorum Veri Erişim (2. Kişi - AU | AIR-54)
const { db, syncReadableExports } = require('../../db');

const reviewRepository = {
  findById(id) {
    return db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(id)) || null;
  },

  findByReservationId(reservationId) {
    return db.prepare('SELECT * FROM reviews WHERE reservation_id = ?').get(Number(reservationId)) || null;
  },

  findByListingId(listingId) {
    return db.prepare(`
      SELECT rv.*, u.name AS guest_name, u.avatar AS guest_avatar
      FROM reviews rv
      LEFT JOIN users u ON u.id = rv.guest_id
      WHERE rv.listing_id = ? AND rv.status = 'approved'
      ORDER BY rv.id DESC
    `).all(Number(listingId));
  },

  createReview(data) {
    const stmt = db.prepare(`
      INSERT INTO reviews (
        reservation_id, listing_id, guest_id,
        cleanliness_rating, location_rating, communication_rating,
        overall_rating, comment, host_reply, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', 'approved', ?)
    `);
    const info = stmt.run(
      data.reservationId,
      data.listingId,
      data.guestId,
      data.cleanlinessRating,
      data.locationRating,
      data.communicationRating,
      data.overallRating,
      data.comment,
      data.createdAt
    );
    syncReadableExports();
    return this.findById(info.lastInsertRowid);
  },

  addHostReply(reviewId, replyText) {
    db.prepare('UPDATE reviews SET host_reply = ? WHERE id = ?').run(replyText, Number(reviewId));
    syncReadableExports();
    return this.findById(reviewId);
  },

  reportReview(reviewId, reason) {
    db.prepare("UPDATE reviews SET status = 'reported', report_reason = ? WHERE id = ?").run(reason, Number(reviewId));
    syncReadableExports();
    return this.findById(reviewId);
  }
};

module.exports = { reviewRepository };
