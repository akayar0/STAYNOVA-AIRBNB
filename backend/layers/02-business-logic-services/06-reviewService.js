// backend/layers/02-business-logic-services/06-reviewService.js — KATMAN 2: Yorum & 3 Kriterli Puanlama Servisi (2. Kişi - AU | AIR-54)
const { reviewRepository } = require('../01-data-access-repositories/06-reviewRepository');
const { reservationRepository } = require('../01-data-access-repositories/04-reservationRepository');

function formatReview(r) {
  return {
    id: r.id,
    reservationId: r.reservation_id,
    listingId: r.listing_id,
    guestId: r.guest_id,
    guestName: r.guest_name || 'Misafir',
    guestAvatar: r.guest_avatar || '',
    cleanlinessRating: r.cleanliness_rating,
    locationRating: r.location_rating,
    communicationRating: r.communication_rating,
    overallRating: r.overall_rating,
    comment: r.comment,
    hostReply: r.host_reply || '',
    status: r.status,
    reportReason: r.report_reason || '',
    createdAt: r.created_at
  };
}

const reviewService = {
  getListingReviews(listingId) {
    const reviews = reviewRepository.findByListingId(listingId).map(formatReview);
    return { status: 200, data: { reviews } };
  },

  submitReview(authUser, body) {
    if (!authUser) {
      return { status: 401, data: { error: 'Yorum yapabilmek için giriş yapmanız gerekmektedir.' } };
    }
    const { reservationId, cleanlinessRating, locationRating, communicationRating, comment } = body;
    const resRow = reservationRepository.findById(reservationId);
    if (!resRow) {
      return { status: 404, data: { error: 'Rezervasyon bulunamadı.' } };
    }
    if (resRow.guest_id !== authUser.id && authUser.role !== 'admin') {
      return { status: 403, data: { error: 'Yalnızca kendi rezervasyonunuz için değerlendirme yapabilirsiniz.' } };
    }
    if (resRow.status !== 'completed') {
      return { status: 400, data: { error: 'Yalnızca konaklaması TAMAMLANAN (completed) rezervasyonlar için puan ve yorum girilebilir.' } };
    }
    if (reviewRepository.findByReservationId(resRow.id)) {
      return { status: 409, data: { error: 'Bu konaklama için daha önce değerlendirme yaptınız.' } };
    }
    if (!comment || String(comment).trim().length < 5) {
      return { status: 400, data: { error: 'Lütfen en az 5 karakterlik bir yorum yazınız.' } };
    }

    const cRate = Math.min(5, Math.max(1, Number(cleanlinessRating) || 5));
    const lRate = Math.min(5, Math.max(1, Number(locationRating) || 5));
    const comRate = Math.min(5, Math.max(1, Number(communicationRating) || 5));
    const overall = Number(((cRate + lRate + comRate) / 3).toFixed(1));

    const created = reviewRepository.createReview({
      reservationId: resRow.id,
      listingId: resRow.listing_id,
      guestId: authUser.id,
      cleanlinessRating: cRate,
      locationRating: lRate,
      communicationRating: comRate,
      overallRating: overall,
      comment: String(comment).trim(),
      createdAt: new Date().toISOString()
    });

    return {
      status: 201,
      data: { message: 'Değerlendirmeniz ve 3 kriterli puanlarınız başarıyla yayınlandı!', review: formatReview(created) }
    };
  },

  replyReview(authUser, reviewId, body) {
    if (!authUser || !['host', 'admin'].includes(authUser.role)) {
      return { status: 403, data: { error: 'Yoruma yanıt vermek için Ev Sahibi yetkisi gereklidir.' } };
    }
    const updated = reviewRepository.addHostReply(reviewId, String(body.hostReply || '').trim());
    return { status: 200, data: { message: 'Ev sahibi yanıtınız eklendi.', review: formatReview(updated) } };
  },

  reportReview(authUser, reviewId, body) {
    if (!authUser) {
      return { status: 401, data: { error: 'Şikayet bildirmek için giriş yapmanız gerekmektedir.' } };
    }
    const updated = reviewRepository.reportReview(reviewId, String(body.reason || 'Uygunsuz içerik bildirimi').trim());
    return { status: 200, data: { message: 'Yorum moderasyon incelemesine iletildi.', review: formatReview(updated) } };
  }
};

module.exports = { reviewService };
