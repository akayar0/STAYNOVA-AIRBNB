// backend/layers/02-business-logic-services/04-reservationService.js — KATMAN 2: Rezervasyon İş Mantığı (1. Kişi - AA | AIR-50)
const { reservationRepository } = require('../01-data-access-repositories/04-reservationRepository');
const { listingRepository } = require('../01-data-access-repositories/02-listingRepository');
const { paymentRepository } = require('../01-data-access-repositories/05-paymentRepository');
const { calculateBookingQuote, safeJsonParse } = require('../../services/pricingAndAvailabilityService');

function formatReservation(row) {
  if (!row) return null;
  const photos = safeJsonParse(row.listing_photos_json, []);
  const firstPhoto = photos[0];
  const listingPhoto = firstPhoto ? (typeof firstPhoto === 'string' ? firstPhoto : firstPhoto.url) : '';
  return {
    id: row.id,
    reservationCode: row.reservation_code,
    listingId: row.listing_id,
    listingTitle: row.listing_title || `İlan #${row.listing_id}`,
    listingCity: row.listing_city || '',
    listingDistrict: row.listing_district || '',
    listingPhoto,
    guestId: row.guest_id,
    guestName: row.guest_name || 'Misafir',
    guestEmail: row.guest_email || '',
    hostId: row.host_id,
    hostName: row.host_name || 'Ev Sahibi',
    checkIn: row.check_in,
    checkOut: row.check_out,
    nights: row.nights,
    adults: row.adults,
    children: row.children,
    nightlyBreakdown: safeJsonParse(row.nightly_breakdown_json, []),
    accommodationTotal: row.accommodation_total,
    cleaningFee: row.cleaning_fee,
    serviceFee: row.service_fee,
    taxAmount: row.tax_amount,
    totalPrice: row.total_price,
    hostNetPayout: row.host_net_payout,
    status: row.status,
    cancellationReason: row.cancellation_reason || '',
    refundAmount: row.refund_amount || 0,
    guestNote: row.guest_note || '',
    createdAt: row.created_at
  };
}

const reservationService = {
  calculateQuote(body) {
    const listingRow = listingRepository.findById(body.listingId);
    if (!listingRow) {
      return { status: 404, data: { valid: false, error: 'İlan bulunamadı.' } };
    }
    const quote = calculateBookingQuote(listingRow, body);
    return { status: quote.valid ? 200 : (quote.conflict ? 409 : 400), data: quote };
  },

  listUserReservations(authUser) {
    if (!authUser) {
      return { status: 401, data: { error: 'Rezervasyonları görmek için giriş yapmanız gerekmektedir.' } };
    }
    const rows = reservationRepository.findByUser(authUser.id, authUser.role);
    return { status: 200, data: { reservations: rows.map(formatReservation) } };
  },

  createReservation(authUser, body) {
    if (!authUser) {
      return { status: 401, data: { error: 'Rezervasyon oluşturmak için giriş yapmanız gerekmektedir.' } };
    }

    const listingRow = listingRepository.findById(body.listingId);
    if (!listingRow) {
      return { status: 404, data: { error: 'İlan bulunamadı.' } };
    }
    if (listingRow.status !== 'active') {
      return { status: 400, data: { error: 'Bu ilan şu anda rezervasyona kapalıdır.' } };
    }

    const quote = calculateBookingQuote(listingRow, body);
    if (!quote.valid) {
      return { status: quote.conflict ? 409 : 400, data: { error: quote.error, conflict: Boolean(quote.conflict), conflictDates: quote.conflictDates || [] } };
    }

    // 3D Ödeme Simülasyonu kontrolü (AIR-52)
    const pay = body.paymentDetails || {};
    if (pay.simulateFailure) {
      return {
        status: 402,
        data: { error: 'Ödeme reddedildi (Simüle Edilen Kart Hatası: Yetersiz Bakiye / 3D Secure Doğrulaması Başarısız).' }
      };
    }

    const nowIso = new Date().toISOString();
    const reservationCode = `SN-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const initialStatus = body.instantConfirm !== false ? 'confirmed' : 'pending';

    const created = reservationRepository.createReservation({
      reservationCode,
      listingId: listingRow.id,
      guestId: authUser.id,
      hostId: listingRow.host_id,
      checkIn: quote.checkIn,
      checkOut: quote.checkOut,
      nights: quote.nights,
      adults: quote.adults,
      children: quote.children,
      nightlyBreakdownJson: JSON.stringify(quote.nightlyBreakdown),
      accommodationTotal: quote.accommodationTotal,
      cleaningFee: quote.cleaningFee,
      serviceFee: quote.serviceFee,
      taxAmount: quote.taxAmount,
      totalPrice: quote.totalPrice,
      hostNetPayout: quote.hostNetPayout,
      status: initialStatus,
      guestNote: body.guestNote || '',
      createdAt: nowIso
    });

    // Ödeme kaydını oluştur (AIR-52)
    const rawCard = String(pay.cardNumber || '5400123456789012').replace(/\D/g, '');
    const last4 = rawCard.slice(-4) || '9012';
    const cardBrand = rawCard.startsWith('4') ? 'Visa' : (rawCard.startsWith('9') ? 'Troy' : 'Mastercard');
    const paymentRecord = paymentRepository.createPayment({
      transactionCode: `TRX-${Date.now().toString().slice(-7)}`,
      invoiceNo: `INV-2026-${String(created.id).padStart(5, '0')}`,
      reservationId: created.id,
      guestId: authUser.id,
      hostId: listingRow.host_id,
      amount: quote.totalPrice,
      refundedAmount: 0,
      hostPayout: quote.hostNetPayout,
      platformCommission: quote.platformCommission,
      taxAmount: quote.taxAmount,
      cardHolder: (pay.cardHolder || authUser.name || 'MİSAFİR').toUpperCase(),
      cardMasked: `**** **** **** ${last4}`,
      cardBrand,
      installments: Math.max(1, Number(pay.installments) || 1),
      paymentStatus: 'paid',
      createdAt: nowIso
    });

    return {
      status: 201,
      data: {
        message: `Rezervasyonunuz (${reservationCode}) oluşturuldu ve ödemeniz başarıyla tahsil edildi!`,
        reservation: formatReservation(created),
        payment: paymentRecord
      }
    };
  },

  updateReservationStatus(authUser, reservationId, body) {
    if (!authUser) {
      return { status: 401, data: { error: 'Yetkisiz erişim.' } };
    }
    const existing = reservationRepository.findById(reservationId);
    if (!existing) {
      return { status: 404, data: { error: 'Rezervasyon bulunamadı.' } };
    }

    const newStatus = body.status;
    if (!['confirmed', 'cancelled', 'completed'].includes(newStatus)) {
      return { status: 400, data: { error: 'Geçersiz rezervasyon durumu.' } };
    }

    const isGuest = existing.guest_id === authUser.id;
    const isHost = existing.host_id === authUser.id;
    const isAdmin = authUser.role === 'admin';

    if (!isGuest && !isHost && !isAdmin) {
      return { status: 403, data: { error: 'Bu rezervasyon üzerinde işlem yetkiniz yok.' } };
    }

    // Konaklamayı tamamlama yalnızca Ev Sahibi ve Admin yetkisindedir
    if (newStatus === 'completed' && !isHost && !isAdmin) {
      return { status: 403, data: { error: 'Konaklamayı tamamlama yetkisi yalnızca Ev Sahibi veya Yöneticiye aittir.' } };
    }

    if (newStatus === 'confirmed' && !isHost && !isAdmin) {
      return { status: 403, data: { error: 'Rezervasyonu onaylama yetkisi yalnızca Ev Sahibi veya Yöneticiye aittir.' } };
    }

    let refundAmount = 0;
    if (newStatus === 'cancelled') {
      refundAmount = existing.total_price;
      paymentRepository.markRefundedByReservation(existing.id, refundAmount);
    }

    const updated = reservationRepository.updateStatus(existing.id, {
      status: newStatus,
      cancellationReason: body.cancellationReason || (newStatus === 'cancelled' ? 'Kullanıcı talebiyle iptal edildi.' : ''),
      refundAmount
    });

    const msgMap = {
      confirmed: 'Rezervasyon onaylandı.',
      cancelled: 'Rezervasyon iptal edildi, tarihler takvimde tekrar açıldı ve ödeme iadesi başlatıldı.',
      completed: 'Konaklama tamamlandı olarak işaretlendi! Misafir artık yorum ve puan bırakabilir.'
    };

    return {
      status: 200,
      data: { message: msgMap[newStatus], reservation: formatReservation(updated) }
    };
  }
};

module.exports = { reservationService, formatReservation };
