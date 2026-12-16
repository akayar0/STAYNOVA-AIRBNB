const { db } = require('../db');

function getDatesBetween(checkIn, checkOut) {
  const dates = [];
  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return dates;
  const cur = new Date(start);
  while (cur < end) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

function getListingBookedDates(listingId, excludeReservationId = null) {
  let sql = `
    SELECT check_in, check_out FROM reservations
    WHERE listing_id = ? AND status IN ('pending', 'confirmed')
  `;
  const params = [listingId];
  if (excludeReservationId) {
    sql += ' AND id != ?';
    params.push(excludeReservationId);
  }
  const rows = db.prepare(sql).all(...params);
  const bookedSet = new Set();
  for (const r of rows) {
    for (const d of getDatesBetween(r.check_in, r.check_out)) {
      bookedSet.add(d);
    }
  }
  return Array.from(bookedSet).sort();
}

function enrichListing(row) {
  if (!row) return null;
  const host = db.prepare('SELECT id, name, email, phone, avatar, bio, city, created_at FROM users WHERE id = ?').get(row.host_id);
  const reviews = db.prepare(`
    SELECT r.*, u.name as guest_name, u.avatar as guest_avatar
    FROM reviews r
    JOIN users u ON u.id = r.guest_id
    WHERE r.listing_id = ? AND r.status = 'approved'
    ORDER BY r.created_at DESC
  `).all(row.id);

  let cleanlinessAvg = 0;
  let locationAvg = 0;
  let communicationAvg = 0;
  let accuracyAvg = 0;
  let checkinAvg = 0;
  let valueAvg = 0;
  let safetyAvg = 0;
  let overallAvg = 0;

  if (reviews.length > 0) {
    cleanlinessAvg = Number((reviews.reduce((a, b) => a + Number(b.cleanliness_rating || 5), 0) / reviews.length).toFixed(2));
    locationAvg = Number((reviews.reduce((a, b) => a + Number(b.location_rating || 5), 0) / reviews.length).toFixed(2));
    communicationAvg = Number((reviews.reduce((a, b) => a + Number(b.communication_rating || 5), 0) / reviews.length).toFixed(2));
    accuracyAvg = Number((reviews.reduce((a, b) => a + Number(b.accuracy_rating || 5), 0) / reviews.length).toFixed(2));
    checkinAvg = Number((reviews.reduce((a, b) => a + Number(b.checkin_rating || 5), 0) / reviews.length).toFixed(2));
    valueAvg = Number((reviews.reduce((a, b) => a + Number(b.value_rating || 5), 0) / reviews.length).toFixed(2));
    safetyAvg = Number((reviews.reduce((a, b) => a + Number(b.safety_rating || 5), 0) / reviews.length).toFixed(2));
    overallAvg = Number((reviews.reduce((a, b) => a + Number(b.overall_rating || 5), 0) / reviews.length).toFixed(2));
  }

  let amenities = [];
  let photos = [];
  let seasonalMultipliers = [];
  let blockedDates = [];
  let warningHistory = [];

  try { amenities = JSON.parse(row.amenities_json || '[]'); } catch (_) {}
  try { photos = JSON.parse(row.photos_json || '[]'); } catch (_) {}
  try { seasonalMultipliers = JSON.parse(row.seasonal_multipliers_json || '[]'); } catch (_) {}
  try { blockedDates = JSON.parse(row.blocked_dates_json || '[]'); } catch (_) {}
  try { warningHistory = JSON.parse(row.warning_history_json || '[]'); } catch (_) {}

  const bookedDates = getListingBookedDates(row.id);
  const coverPhoto = (photos.find(p => p.isCover) || photos[0] || { url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80' }).url;

  return {
    id: row.id,
    hostId: row.host_id,
    host: host ? {
      id: host.id,
      name: host.name,
      email: host.email,
      phone: host.phone,
      avatar: host.avatar,
      bio: host.bio,
      city: host.city
    } : null,
    title: row.title,
    description: row.description,
    propertyType: row.property_type,
    categoryLabel: row.category_label,
    city: row.city,
    district: row.district,
    neighborhood: row.neighborhood,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    basePrice: row.base_price,
    cleaningFee: row.cleaning_fee,
    maxAdults: row.max_adults,
    maxChildren: row.max_children,
    maxGuests: row.max_adults + row.max_children,
    bedrooms: row.bedrooms,
    beds: row.beds,
    bathrooms: row.bathrooms,
    amenities,
    photos,
    coverPhoto,
    seasonalMultipliers,
    blockedDates,
    bookedDates,
    unavailableDates: Array.from(new Set([...blockedDates, ...bookedDates])).sort(),
    cancellationPolicy: row.cancellation_policy,
    status: row.status,
    moderationNote: row.moderation_note,
    warningCount: Number(row.warning_count || 0),
    warningHistory,
    createdAt: row.created_at,
    rating: overallAvg,
    reviewCount: reviews.length,
    ratingBreakdown: {
      cleanliness: cleanlinessAvg,
      location: locationAvg,
      communication: communicationAvg,
      accuracy: accuracyAvg,
      checkin: checkinAvg,
      value: valueAvg,
      safety: safetyAvg,
      overall: overallAvg
    },
    reviews: reviews.map(rv => ({
      id: rv.id,
      reservationId: rv.reservation_id,
      listingId: rv.listing_id,
      guestId: rv.guest_id,
      guestName: rv.guest_name,
      guestAvatar: rv.guest_avatar,
      cleanlinessRating: Number(rv.cleanliness_rating || 5),
      locationRating: Number(rv.location_rating || 5),
      communicationRating: Number(rv.communication_rating || 5),
      accuracyRating: Number(rv.accuracy_rating || 5),
      checkinRating: Number(rv.checkin_rating || 5),
      valueRating: Number(rv.value_rating || 5),
      safetyRating: Number(rv.safety_rating || 5),
      overallRating: Number(rv.overall_rating || 5),
      comment: rv.comment,
      hostReply: rv.host_reply || '',
      status: rv.status,
      createdAt: rv.created_at
    }))
  };
}

function calculateDynamicPricing(listing, checkIn, checkOut, adults = 2, children = 0) {
  const nightsList = getDatesBetween(checkIn, checkOut);
  if (nightsList.length === 0) {
    return { valid: false, error: 'Geçerli bir giriş ve çıkış tarihi seçiniz (en az 1 gece).' };
  }

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if (checkIn < todayStr) {
    return { valid: false, error: 'Bugünden önceki geçmiş bir tarihe randevu veya rezervasyon yapılamaz.' };
  }

  const totalGuests = Number(adults) + Number(children);
  if (Number(adults) > listing.maxAdults || totalGuests > (listing.maxAdults + listing.maxChildren)) {
    return {
      valid: false,
      error: `Kapasite aşımı: Bu mülk en fazla ${listing.maxAdults} yetişkin (toplam ${listing.maxAdults + listing.maxChildren} misafir) ağırlayabilir.`
    };
  }

  const conflictingBooked = nightsList.filter(d => listing.bookedDates.includes(d));
  const conflictingBlocked = nightsList.filter(d => listing.blockedDates.includes(d));

  if (conflictingBooked.length > 0 || conflictingBlocked.length > 0) {
    return {
      valid: false,
      conflict: true,
      conflictingBooked,
      conflictingBlocked,
      error: conflictingBooked.length > 0
        ? `Seçilen tarihlerde (${conflictingBooked.join(', ')}) mülk başka bir misafir tarafından rezerve edilmiş (Çift Rezervasyon Koruma Motoru).`
        : `Seçilen tarihlerde (${conflictingBlocked.join(', ')}) mülk ev sahibi tarafından kapalı konuma getirilmiş.`
    };
  }

  const effectiveNightlyPrice = (listing.discountPrice && Number(listing.discountPrice) < Number(listing.basePrice))
    ? Number(listing.discountPrice)
    : Number(listing.basePrice);

  const nightlyBreakdown = nightsList.map(dateStr => ({
    date: dateStr,
    basePrice: effectiveNightlyPrice,
    multiplier: 1.0,
    price: effectiveNightlyPrice,
    label: 'Her Şey Dahil Gecelik Fiyat'
  }));

  const totalPrice = nightsList.length * effectiveNightlyPrice;
  const taxAmount = Math.round(totalPrice * 0.08);
  const serviceFee = Math.round(totalPrice * 0.04);
  const cleaningFee = Math.round(totalPrice * 0.0432);
  const accommodationTotal = Math.max(0, totalPrice - taxAmount - serviceFee - cleaningFee);
  const hostNetPayout = accommodationTotal + cleaningFee;

  return {
    valid: true,
    conflict: false,
    nights: nightsList.length,
    nightlyBreakdown,
    accommodationTotal,
    cleaningFee,
    serviceFee,
    taxAmount,
    totalPrice,
    hostNetPayout
  };
}

function enrichReservation(r) {
  const listing = db.prepare('SELECT id, title, city, district, property_type, category_label, photos_json, cancellation_policy, address FROM listings WHERE id = ?').get(r.listing_id);
  const guest = db.prepare('SELECT id, name, email, phone, avatar FROM users WHERE id = ?').get(r.guest_id);
  const host = db.prepare('SELECT id, name, email, phone, avatar FROM users WHERE id = ?').get(r.host_id);
  const payment = db.prepare('SELECT * FROM payments WHERE reservation_id = ?').get(r.id);
  const review = db.prepare('SELECT * FROM reviews WHERE reservation_id = ? AND guest_id = ? AND listing_id = ?').get(r.id, r.guest_id, r.listing_id);

  let coverPhoto = '';
  if (listing) {
    try {
      const photos = JSON.parse(listing.photos_json || '[]');
      coverPhoto = (photos.find(p => p.isCover) || photos[0] || {}).url || '';
    } catch (_) {}
  }

  let nightlyBreakdown = [];
  try { nightlyBreakdown = JSON.parse(r.nightly_breakdown_json || '[]'); } catch (_) {}

  return {
    id: r.id,
    reservationCode: r.reservation_code,
    listingId: r.listing_id,
    listingTitle: listing ? listing.title : 'Silinmiş İlan',
    listingCity: listing ? `${listing.district}, ${listing.city}` : '',
    listingAddress: listing ? listing.address : '',
    listingCover: coverPhoto,
    cancellationPolicy: listing ? listing.cancellation_policy : 'esnek',
    guestId: r.guest_id,
    guestName: guest ? guest.name : '',
    guestEmail: guest ? guest.email : '',
    guestPhone: guest ? guest.phone : '',
    guestAvatar: guest ? guest.avatar : '',
    hostId: r.host_id,
    hostName: host ? host.name : '',
    hostEmail: host ? host.email : '',
    hostPhone: host ? host.phone : '',
    checkIn: r.check_in,
    checkOut: r.check_out,
    nights: r.nights,
    adults: r.adults,
    children: r.children,
    nightlyBreakdown,
    accommodationTotal: r.accommodation_total,
    cleaningFee: r.cleaning_fee,
    serviceFee: r.service_fee,
    taxAmount: r.tax_amount,
    totalPrice: r.total_price,
    hostNetPayout: r.host_net_payout,
    status: r.status,
    cancellationReason: r.cancellation_reason || '',
    refundAmount: r.refund_amount || 0,
    guestNote: r.guest_note || '',
    createdAt: r.created_at,
    hasReview: Boolean(review),
    review: review ? {
      id: review.id,
      overallRating: review.overall_rating,
      comment: review.comment
    } : null,
    payment: payment ? {
      id: payment.id,
      transactionCode: payment.transaction_code,
      invoiceNo: payment.invoice_no,
      amount: payment.amount,
      refundedAmount: payment.refunded_amount,
      hostPayout: payment.host_payout,
      platformCommission: payment.platform_commission,
      taxAmount: payment.tax_amount,
      cardHolder: payment.card_holder,
      cardMasked: payment.card_masked,
      cardBrand: payment.card_brand,
      installments: payment.installments,
      paymentStatus: payment.payment_status,
      iyzicoPaymentId: payment.iyzico_payment_id || '',
      iyzicoTransactionId: payment.iyzico_transaction_id || '',
      paymentProvider: payment.payment_provider || 'staynova',
      createdAt: payment.created_at
    } : null
  };
}

module.exports = {
  getDatesBetween,
  getListingBookedDates,
  enrichListing,
  calculateDynamicPricing,
  enrichReservation
};

