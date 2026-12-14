// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 9. Admin Yönetimi
const { db } = require('../../db');

const adminRepository = {
  getAllUsers() {
    return db.prepare('SELECT * FROM users ORDER BY id ASC').all();
  },

  getAllListings() {
    return db.prepare('SELECT * FROM listings ORDER BY id DESC').all();
  },

  getAllReservations() {
    return db.prepare('SELECT * FROM reservations ORDER BY created_at DESC').all();
  },

  getAllReviewsWithDetails() {
    return db.prepare(`
      SELECT r.*, u.name as guest_name, u.email as guest_email, l.title as listing_title
      FROM reviews r
      JOIN users u ON u.id = r.guest_id
      JOIN listings l ON l.id = r.listing_id
      ORDER BY r.created_at DESC
    `).all();
  },

  updateUserRoleAndStatus(userId, { role, status, statusReason }) {
    db.prepare('UPDATE users SET role = ?, status = ?, status_reason = ? WHERE id = ?').run(
      role,
      status,
      statusReason !== undefined ? String(statusReason) : '',
      Number(userId)
    );
  },

  moderateListing(listingId, { status, moderationNote }) {
    db.prepare('UPDATE listings SET status = ?, moderation_note = ? WHERE id = ?').run(
      status || 'active',
      moderationNote || '',
      Number(listingId)
    );
  },

  deleteReview(reviewId) {
    db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(reviewId));
  },

  approveReview(reviewId) {
    db.prepare('UPDATE reviews SET status = ?, report_reason = ? WHERE id = ?').run('approved', '', Number(reviewId));
  }
};

module.exports = { adminRepository };

