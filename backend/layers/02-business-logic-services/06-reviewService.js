// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 6. Değerlendirme ve Yorum
const { reviewRepository } = require('../01-data-access-repositories/06-reviewRepository');
const { reservationRepository } = require('../01-data-access-repositories/04-reservationRepository');

const reviewService = {
  submitReview(authUser, body) {
    const { reservationId, cleanlinessRating, locationRating, communicationRating, comment } = body;

    const resRow = reservationRepository.findById(reservationId);
    if (!resRow) {
      return { status: 404, data: { error: 'İlgili rezervasyon bulunamadı.' } };
    }
    if (resRow.guest_id !== authUser.id && authUser.role !== 'admin') {
      return { status: 403, data: { error: 'Yalnızca kendi rezervasyonunuz için değerlendirme yapabilirsiniz.' } };
    }
    if (resRow.status !== 'completed') {
      return { status: 400, data: { error: 'Yalnızca konaklaması TAMAMLANAN (completed) rezervasyonlar için puan ve yorum girilebilir.' } };
    }
    const existingRev = reviewRepository.findByReservationId(resRow.id, authUser.id);
    if (existingRev) {
      return { status: 409, data: { error: 'Bu konaklama için daha önce değerlendirme yaptınız.' } };
    }

    const cRate = Math.min(5, Math.max(1, Number(cleanlinessRating) || 5));
    const lRate = Math.min(5, Math.max(1, Number(locationRating) || 5));
    const comRate = Math.min(5, Math.max(1, Number(communicationRating) || 5));
    const overall = Number(((cRate + lRate + comRate) / 3).toFixed(1));

    if (!comment || String(comment).trim().length < 5) {
      return { status: 400, data: { error: 'Lütfen konaklama deneyiminizi anlatan bir yorum metni giriniz.' } };
    }

    reviewRepository.createReview({
      reservationId: resRow.id,
      listingId: resRow.listing_id,
      guestId: authUser.id,
      cleanlinessRating: cRate,
      locationRating: lRate,
      communicationRating: comRate,
      overallRating: overall,
      comment: comment.trim(),
      createdAt: new Date().toISOString()
    });

    return {
      status: 201,
      data: { message: 'Değerlendirmeniz ve puanlarınız başarıyla yayınlandı!' }
    };
  },

  replyToReview(reviewId, body) {
    reviewRepository.updateHostReply(reviewId, body.reply || '');
    return { status: 200, data: { message: 'Ev sahibi yanıtınız eklendi.' } };
  },

  reportReview(reviewId, body) {
    reviewRepository.flagReview(reviewId, body.reason);
    return { status: 200, data: { message: 'Yorum incelenmek üzere Admin Moderasyon Paneline bildirildi.' } };
  }
};

module.exports = { reviewService };

