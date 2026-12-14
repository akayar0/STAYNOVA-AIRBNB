// backend/services/pricingAndAvailabilityService.js — Çift Rezervasyon Önleme & Dinamik Fiyat Çekirdeği (1. Kişi - AA | AIR-50, AIR-52)
const { db } = require('../db');
const { CATEGORY_LABELS } = require('../config/constants');

function safeJsonParse(str, fallback = []) {
  if (!str) return fallback;
  if (typeof str !== 'string') return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function getDatesBetween(startDateStr, endDateStr) {
  const dates = [];
  const curr = new Date(startDateStr);
  const end = new Date(endDateStr);
  if (isNaN(curr.getTime()) || isNaN(end.getTime()) || curr >= end) return dates;
  while (curr < end) {
    dates.push(curr.toISOString().slice(0, 10));
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
}

function enrichListing(row) {
  if (!row) return null;
  const amenities = safeJsonParse(row.amenities_json, []);
  const photos = safeJsonParse(row.photos_json, []);
  const seasonalMultipliers = safeJsonParse(row.seasonal_multipliers_json, []);
  const blockedDates = safeJsonParse(row.blocked_dates_json, []);

  const resRows = db
    .prepare("SELECT check_in, check_out FROM reservations WHERE listing_id = ? AND status IN ('pending', 'confirmed')")
    .all(row.id);

  const bookedDates = [];
  for (const r of resRows) {
    bookedDates.push(...getDatesBetween(r.check_in, r.check_out));
  }

  const unavailableDates = Array.from(new Set([...blockedDates, ...bookedDates])).sort();
  const hostUser = db.prepare('SELECT id, name, email, phone, avatar, city FROM users WHERE id = ?').get(row.host_id);

  // Yorum ortalamalarını hesapla
  const reviewStats = db
    .prepare("SELECT COUNT(*) as cnt, AVG(overall_rating) as avg_rating, AVG(cleanliness_rating) as avg_clean, AVG(location_rating) as avg_loc, AVG(communication_rating) as avg_comm FROM reviews WHERE listing_id = ? AND status = 'approved'")
    .get(row.id);

  const coverPhotoObj = photos.find(p => p && p.isCover) || photos[0] || null;
  const coverPhoto = coverPhotoObj
    ? (typeof coverPhotoObj === 'string' ? coverPhotoObj : coverPhotoObj.url)
    : 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1000&auto=format&fit=crop&q=80';

  const basePrice = Number(row.base_price) || 2500;
  const rawDiscounted = row.discounted_price !== null && row.discounted_price !== undefined && row.discounted_price !== ''
    ? Number(row.discounted_price)
    : null;
  const hasDiscount = rawDiscounted !== null && rawDiscounted > 0 && rawDiscounted < basePrice;

  return {
    id: row.id,
    hostId: row.host_id,
    hostName: hostUser ? hostUser.name : 'Ev Sahibi',
    hostAvatar: hostUser ? hostUser.avatar : '',
    title: row.title,
    description: row.description,
    propertyType: row.property_type,
    categoryLabel: row.category_label || CATEGORY_LABELS[row.property_type] || 'Konut & Otel',
    city: row.city,
    district: row.district,
    neighborhood: row.neighborhood || '',
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    basePrice,
    discountedPrice: hasDiscount ? rawDiscounted : null,
    effectivePrice: hasDiscount ? rawDiscounted : basePrice,
    discountAmount: hasDiscount ? Math.round(basePrice - rawDiscounted) : 0,
    discountNote: hasDiscount ? (row.discount_note || 'Kısa Süreli İndirim') : '',
    lowest7DayAutoBadge: hasDiscount ? 'Son 7 günün en düşük fiyatı' : '',
    cleaningFee: Number(row.cleaning_fee) || 0,
    maxAdults: Number(row.max_adults) || 2,
    maxChildren: Number(row.max_children) || 0,
    maxGuests: (Number(row.max_adults) || 2) + (Number(row.max_children) || 0),
    bedrooms: Number(row.bedrooms) || 1,
    beds: Number(row.beds) || 1,
    bathrooms: Number(row.bathrooms) || 1,
    amenities,
    photos: photos.map((p, idx) =>
      typeof p === 'string'
        ? { url: p, caption: `Görsel ${idx + 1}`, isCover: idx === 0 }
        : { url: p.url, caption: p.caption || `Görsel ${idx + 1}`, isCover: Boolean(p.isCover || idx === 0) }
    ),
    coverPhoto,
    seasonalMultipliers,
    blockedDates,
    bookedDates,
    unavailableDates,
    cancellationPolicy: row.cancellation_policy || 'esnek',
    status: row.status || 'active',
    moderationNote: row.moderation_note || '',
    reviewCount: reviewStats ? Number(reviewStats.cnt || 0) : 0,
    averageRating: reviewStats && reviewStats.avg_rating ? Number(Number(reviewStats.avg_rating).toFixed(1)) : 4.8,
    ratingBreakdown: {
      cleanliness: reviewStats && reviewStats.avg_clean ? Number(Number(reviewStats.avg_clean).toFixed(1)) : 4.8,
      location: reviewStats && reviewStats.avg_loc ? Number(Number(reviewStats.avg_loc).toFixed(1)) : 4.9,
      communication: reviewStats && reviewStats.avg_comm ? Number(Number(reviewStats.avg_comm).toFixed(1)) : 4.9
    },
    createdAt: row.created_at
  };
}

/**
 * AIR-50 (Çift Rezervasyon Kontrolü) + AIR-52 (Dinamik Sezonluk Fiyat Hesaplama Motoru)
 */
function calculateBookingQuote(listingRow, { checkIn, checkOut, adults = 1, children = 0 }) {
  const listing = listingRow && listingRow.unavailableDates ? listingRow : enrichListing(listingRow);
  if (!listing) {
    return { valid: false, error: 'İlan bulunamadı.' };
  }

  if (!checkIn || !checkOut) {
    return { valid: false, error: 'Giriş ve çıkış tarihleri zorunludur.' };
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  if (checkIn < todayStr) {
    return { valid: false, error: 'Geçmiş bir tarihe rezervasyon yapılamaz.' };
  }

  const requestedDates = getDatesBetween(checkIn, checkOut);
  if (requestedDates.length === 0) {
    return { valid: false, error: 'Çıkış tarihi, giriş tarihinden en az 1 gün sonra olmalıdır.' };
  }

  const numAdults = Math.max(1, Number(adults) || 1);
  const numChildren = Math.max(0, Number(children) || 0);
  if (numAdults > listing.maxAdults || (numAdults + numChildren) > listing.maxGuests) {
    return {
      valid: false,
      error: `Misafir kapasitesi aşıldı. Bu mülk en fazla ${listing.maxAdults} yetişkin ve toplam ${listing.maxGuests} misafir kabul etmektedir.`
    };
  }

  // AIR-50: ÇİFT REZERVASYON (DOUBLE-BOOKING) KONTROLÜ
  const conflictDates = requestedDates.filter(d => listing.unavailableDates.includes(d));
  if (conflictDates.length > 0) {
    return {
      valid: false,
      conflict: true,
      conflictDates,
      error: `Çift Rezervasyon Engellendi! Seçilen tarihlerde (${conflictDates.join(', ')}) mülk zaten rezerve edilmiş veya kapalı.`
    };
  }

  // AIR-52: DİNAMİK SEZONLUK FİYAT HESAPLAMA MOTORU
  const baseUnitPrice = listing.effectivePrice || listing.basePrice;
  let accommodationTotal = 0;
  const nightlyBreakdown = requestedDates.map(dateStr => {
    let multiplier = 1.0;
    let seasonLabel = 'Standart Dönem';
    for (const sm of (listing.seasonalMultipliers || [])) {
      if (sm.startDate && sm.endDate && dateStr >= sm.startDate && dateStr <= sm.endDate) {
        multiplier = Number(sm.multiplier) || 1.0;
        seasonLabel = sm.label || 'Özel Sezon';
        break;
      }
    }
    const nightlyRate = Math.round(baseUnitPrice * multiplier);
    accommodationTotal += nightlyRate;
    return {
      date: dateStr,
      basePrice: baseUnitPrice,
      multiplier,
      seasonLabel,
      price: nightlyRate
    };
  });

  const cleaningFee = Math.round(listing.cleaningFee || 0);
  const serviceFee = Math.round(accommodationTotal * 0.12); // %12 Hizmet Bedeli
  const taxAmount = Math.round((accommodationTotal + cleaningFee + serviceFee) * 0.10); // %10 Vergi
  const totalPrice = accommodationTotal + cleaningFee + serviceFee + taxAmount;
  const hostNetPayout = Math.round((accommodationTotal + cleaningFee) * 0.97); // Ev Sahibi Net Kazanç
  const platformCommission = totalPrice - hostNetPayout - taxAmount;

  return {
    valid: true,
    conflict: false,
    listingId: listing.id,
    checkIn,
    checkOut,
    nights: requestedDates.length,
    adults: numAdults,
    children: numChildren,
    nightlyBreakdown,
    accommodationTotal,
    cleaningFee,
    serviceFee,
    taxAmount,
    totalPrice,
    hostNetPayout,
    platformCommission
  };
}

module.exports = {
  enrichListing,
  getDatesBetween,
  safeJsonParse,
  calculateBookingQuote
};
