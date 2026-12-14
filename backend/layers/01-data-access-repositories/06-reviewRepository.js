// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 6. Değerlendirme ve Yorum
const { db } = require('../../db');

const reviewRepository = {
  findByReservationId(reservationId, guestId = null) {
    if (guestId !== null && guestId !== undefined) {
      return db.prepare('SELECT id FROM reviews WHERE reservation_id = ? AND guest_id = ?').get(Number(reservationId), Number(guestId));
    }
    return db.prepare('SELECT id FROM reviews WHERE reservation_id = ?').get(Number(reservationId));
  },

  createReview(data) {
    db.prepare(`
      INSERT INTO reviews (
        reservation_id, listing_id, guest_id,
        cleanliness_rating, location_rating, communication_rating, overall_rating,
        comment, host_reply, status, report_reason, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', 'approved', '', ?)
    `).run(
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
  },

  updateHostReply(reviewId, reply) {
    db.prepare('UPDATE reviews SET host_reply = ? WHERE id = ?').run(reply || '', Number(reviewId));
  },

  flagReview(reviewId, reason) {
    db.prepare('UPDATE reviews SET status = ?, report_reason = ? WHERE id = ?').run(
      'flagged',
      reason || 'Uygunsuz içerik veya spam bildirimi',
      Number(reviewId)
    );
  }
};

module.exports = { reviewRepository };

