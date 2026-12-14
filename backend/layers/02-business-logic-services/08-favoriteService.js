// backend/layers/02-business-logic-services/08-favoriteService.js — KATMAN 2: Favoriler İş Mantığı (2. Kişi - AU | AIR-22)
const { favoriteRepository } = require('../01-data-access-repositories/08-favoriteRepository');
const { enrichListing } = require('../../services/pricingAndAvailabilityService');

const favoriteService = {
  getFavorites(authUser) {
    if (!authUser) {
      return { status: 401, data: { error: 'Favori listenizi görmek için giriş yapmanız gerekmektedir.' } };
    }
    const rows = favoriteRepository.findByUser(authUser.id);
    const favorites = rows.map(r => ({
      ...enrichListing(r),
      favoriteId: r.fav_id,
      favoriteNote: r.fav_note || '',
      favoritedAt: r.fav_created_at
    }));
    const favoriteIds = favorites.map(f => f.id);
    return { status: 200, data: { favorites, favoriteIds } };
  },

  toggleFavorite(authUser, body) {
    if (!authUser) {
      return { status: 401, data: { error: 'Favorilere eklemek için giriş yapmanız gerekmektedir.' } };
    }
    const listingId = Number(body.listingId);
    if (!listingId) {
      return { status: 400, data: { error: 'Geçerli bir ilan kimliği (listingId) gereklidir.' } };
    }
    const existing = favoriteRepository.findByUserAndListing(authUser.id, listingId);
    if (existing) {
      favoriteRepository.removeById(existing.id);
      return { status: 200, data: { favorited: false, listingId, message: 'İlan favori listenizden çıkarıldı.' } };
    }
    favoriteRepository.addFavorite({
      userId: authUser.id,
      listingId,
      note: body.note || '',
      createdAt: new Date().toISOString()
    });
    return { status: 200, data: { favorited: true, listingId, message: 'İlan favori listenize kaydedildi!' } };
  }
};

module.exports = { favoriteService };
