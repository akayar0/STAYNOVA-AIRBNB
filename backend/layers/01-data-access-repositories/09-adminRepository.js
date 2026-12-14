// backend/layers/01-data-access-repositories/09-adminRepository.js — KATMAN 1: Admin Veri Erişim (2. Kişi - AU | AIR-23)
const { db, syncReadableExports } = require('../../db');

const adminRepository = {
  getAllUsers() {
    return db.prepare('SELECT id, name, email, role, phone, city, status, status_reason, created_at FROM users ORDER BY id DESC').all();
  },

  getAllListings() {
    return db.prepare(`
      SELECT l.*, u.name AS host_name, u.email AS host_email
      FROM listings l
      LEFT JOIN users u ON u.id = l.host_id
      ORDER BY l.id DESC
    `).all();
  },

  getAllReservations() {
    return db.prepare(`
      SELECT r.*, l.title AS listing_title, g.name AS guest_name, h.name AS host_name
      FROM reservations r
      LEFT JOIN listings l ON l.id = r.listing_id
      LEFT JOIN users g ON g.id = r.guest_id
      LEFT JOIN users h ON h.id = r.host_id
      ORDER BY r.id DESC
    `).all();
  },

  getAllReviews() {
    return db.prepare(`
      SELECT rv.*, l.title AS listing_title, u.name AS guest_name
      FROM reviews rv
      LEFT JOIN listings l ON l.id = rv.listing_id
      LEFT JOIN users u ON u.id = rv.guest_id
      ORDER BY rv.id DESC
    `).all();
  },

  getAllPayments() {
    return db.prepare('SELECT * FROM payments ORDER BY id DESC').all();
  },

  updateUserRoleAndStatus(userId, { role, status, statusReason = '' }) {
    db.prepare('UPDATE users SET role = ?, status = ?, status_reason = ? WHERE id = ?').run(
      role,
      status,
      statusReason,
      Number(userId)
    );
    syncReadableExports();
  },

  updateListingModeration(listingId, { status, moderationNote = '' }) {
    db.prepare('UPDATE listings SET status = ?, moderation_note = ? WHERE id = ?').run(
      status,
      moderationNote,
      Number(listingId)
    );
    syncReadableExports();
  },

  updateReviewStatus(reviewId, status) {
    db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, Number(reviewId));
    syncReadableExports();
  },

  deleteReview(reviewId) {
    db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(reviewId));
    syncReadableExports();
  }
};

module.exports = { adminRepository };
