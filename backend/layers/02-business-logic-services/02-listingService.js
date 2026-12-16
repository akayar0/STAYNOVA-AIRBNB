// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 2. İlan Yönetimi
const { listingRepository } = require('../01-data-access-repositories/02-listingRepository');
const { CATEGORY_LABELS } = require('../../config/constants');
const { enrichListing } = require('../../services/pricingAndAvailabilityService');

const listingService = {
  getListingDetail(id) {
    const row = listingRepository.findById(id);
    if (!row) {
      return { status: 404, data: { error: 'İlan bulunamadı.' } };
    }
    return { status: 200, data: { listing: enrichListing(row) } };
  },

  createListing(authUser, body) {
    if (!authUser || !['host', 'admin'].includes(authUser.role)) {
      return { status: 403, data: { error: 'İlan oluşturmak için Ev Sahibi (Host) veya Yönetici (Admin) yetkisi gereklidir.' } };
    }
    const propType = body.propertyType || 'daire';
    const catLabel = CATEGORY_LABELS[propType] || 'Konut & Otel';
    const initialStatus = 'pending_approval';
    const now = new Date().toISOString();

    const photos = Array.isArray(body.photos) && body.photos.length > 0
      ? body.photos
      : [{ id: `p_${Date.now()}`, url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', caption: 'Vitrin Görseli', isCover: true }];

    const localPhotoCount = photos.filter(p => p && (p.source === 'local' || String(p.url || '').startsWith('data:image/'))).length;
    if (localPhotoCount > 10) {
      return { status: 400, data: { error: 'Cihazınızdan en fazla 10 adet yerel fotoğraf yükleyebilirsiniz.' } };
    }

    const ownerHostId = authUser.role === 'admin' && body.hostId
      ? Number(body.hostId)
      : Number(authUser.id);

    const created = listingRepository.createListing({
      hostId: ownerHostId,
      title: body.title || 'Yeni Konaklama İlanı',
      description: body.description || '',
      propertyType: propType,
      categoryLabel: catLabel,
      city: body.city || 'Antalya',
      district: body.district || 'Merkez',
      neighborhood: body.neighborhood || '',
      address: body.address || '',
      lat: Number(body.lat) || 36.88,
      lng: Number(body.lng) || 30.70,
      basePrice: Number(body.basePrice) || 2500,
      cleaningFee: Number(body.cleaningFee) || 400,
      maxAdults: Number(body.maxAdults) || 2,
      maxChildren: Number(body.maxChildren) || 1,
      bedrooms: Number(body.bedrooms) || 1,
      beds: Number(body.beds) || 1,
      bathrooms: Number(body.bathrooms) || 1,
      amenitiesJson: JSON.stringify(body.amenities || []),
      photosJson: JSON.stringify(photos),
      seasonalMultipliersJson: JSON.stringify(body.seasonalMultipliers || []),
      blockedDatesJson: JSON.stringify(body.blockedDates || []),
      cancellationPolicy: body.cancellationPolicy || 'esnek',
      status: initialStatus,
      moderationNote: initialStatus === 'pending_approval' ? 'Moderasyon onayı bekleniyor.' : 'Onaylandı',
      createdAt: now
    });

    return {
      status: 201,
      data: {
        message: initialStatus === 'pending_approval'
          ? 'İlanınız kaydedildi ve yönetici moderasyon onayına gönderildi.'
          : 'İlan başarıyla oluşturuldu.',
        listing: enrichListing(created)
      }
    };
  },

  updateListing(authUser, id, body) {
    const existing = listingRepository.findById(id);
    if (!existing) {
      return { status: 404, data: { error: 'İlan bulunamadı.' } };
    }
    if (existing.host_id !== authUser.id && authUser.role !== 'admin') {
      return { status: 403, data: { error: 'Bu ilanı düzenleme yetkiniz yok.' } };
    }

    if (Array.isArray(body.photos)) {
      const localPhotoCount = body.photos.filter(p => p && (p.source === 'local' || String(p.url || '').startsWith('data:image/'))).length;
      if (localPhotoCount > 10) {
        return { status: 400, data: { error: 'Cihazınızdan en fazla 10 adet yerel fotoğraf yükleyebilirsiniz.' } };
      }
    }

    const propType = body.propertyType || existing.property_type;
    const updated = listingRepository.updateListing(id, {
      title: body.title !== undefined ? body.title : existing.title,
      description: body.description !== undefined ? body.description : existing.description,
      propertyType: propType,
      categoryLabel: CATEGORY_LABELS[propType] || existing.category_label,
      city: body.city !== undefined ? body.city : existing.city,
      district: body.district !== undefined ? body.district : existing.district,
      neighborhood: body.neighborhood !== undefined ? body.neighborhood : existing.neighborhood,
      address: body.address !== undefined ? body.address : existing.address,
      basePrice: body.basePrice !== undefined ? Number(body.basePrice) : existing.base_price,
      cleaningFee: body.cleaningFee !== undefined ? Number(body.cleaningFee) : existing.cleaning_fee,
      maxAdults: body.maxAdults !== undefined ? Number(body.maxAdults) : existing.max_adults,
      maxChildren: body.maxChildren !== undefined ? Number(body.maxChildren) : existing.max_children,
      bedrooms: body.bedrooms !== undefined ? Number(body.bedrooms) : existing.bedrooms,
      beds: body.beds !== undefined ? Number(body.beds) : existing.beds,
      bathrooms: body.bathrooms !== undefined ? Number(body.bathrooms) : existing.bathrooms,
      amenitiesJson: body.amenities !== undefined ? JSON.stringify(body.amenities) : existing.amenities_json,
      photosJson: body.photos !== undefined ? JSON.stringify(body.photos) : existing.photos_json,
      seasonalMultipliersJson: body.seasonalMultipliers !== undefined ? JSON.stringify(body.seasonalMultipliers) : existing.seasonal_multipliers_json,
      blockedDatesJson: body.blockedDates !== undefined ? JSON.stringify(body.blockedDates) : existing.blocked_dates_json,
      cancellationPolicy: body.cancellationPolicy !== undefined ? body.cancellationPolicy : existing.cancellation_policy,
      status: body.status !== undefined ? body.status : existing.status,
      moderationNote: body.moderationNote !== undefined ? body.moderationNote : existing.moderation_note
    });

    return {
      status: 200,
      data: {
        message: 'İlan bilgileri güncellendi.',
        listing: enrichListing(updated)
      }
    };
  },

  deleteListing(authUser, id) {
    const existing = listingRepository.findById(id);
    if (!existing) {
      return { status: 404, data: { error: 'İlan bulunamadı.' } };
    }
    if (existing.host_id !== authUser.id && authUser.role !== 'admin') {
      return { status: 403, data: { error: 'Bu ilanı silme yetkiniz yok.' } };
    }
    listingRepository.deleteById(id);
    return { status: 200, data: { message: 'İlan sistemden kalıcı olarak silindi.' } };
  }
};

module.exports = { listingService };

