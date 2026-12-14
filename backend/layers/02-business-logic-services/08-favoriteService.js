// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 8. Favoriler
const { favoriteRepository } = require('../01-data-access-repositories/08-favoriteRepository');
const { listingRepository } = require('../01-data-access-repositories/02-listingRepository');
const { enrichListing } = require('../../services/pricingAndAvailabilityService');

const favoriteService = {
  getFavorites(authUser) {
    if (!authUser) {
      return { status: 200, data: { favoriteIds: [], favorites: [] } };
    }
    const favRows = favoriteRepository.findByUserId(authUser.id);
    const favorites = favRows.map(f => {
      const lRow = listingRepository.findById(f.listing_id);
      return lRow ? {
        ...enrichListing(lRow),
        favoriteNote: f.note || '',
        favoritedAt: f.created_at
      } : null;
    }).filter(Boolean);

    const favoriteIds = favorites.map(f => f.id);

    // Veritabanında silinmiş veya geçersiz kalmış yetim favori kayıtlarını temizle
    const validSet = new Set(favoriteIds);
    favRows.forEach(f => {
      if (!validSet.has(f.listing_id)) {
        try { favoriteRepository.removeById(f.id); } catch (_) {}
      }
    });

    return { status: 200, data: { favoriteIds, favorites } };
  },

  toggleFavorite(authUser, body) {
    const listingId = Number(body.listingId);
    const existing = favoriteRepository.findByUserAndListing(authUser.id, listingId);

    if (existing) {
      favoriteRepository.removeById(existing.id);
      return { status: 200, data: { favorited: false, message: 'İlan favori listenizden çıkarıldı.' } };
    } else {
      favoriteRepository.addFavorite({
        userId: authUser.id,
        listingId,
        note: body.note || '',
        createdAt: new Date().toISOString()
      });
      return { status: 200, data: { favorited: true, message: 'İlan favori listenize kaydedildi!' } };
    }
  }
};

module.exports = { favoriteService };

