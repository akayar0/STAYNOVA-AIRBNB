// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 4. Rezervasyon Yönetimi
const { reservationRepository } = require('../01-data-access-repositories/04-reservationRepository');
const { listingRepository } = require('../01-data-access-repositories/02-listingRepository');
const { paymentRepository } = require('../01-data-access-repositories/05-paymentRepository');
const { enrichListing, calculateDynamicPricing, enrichReservation } = require('../../services/pricingAndAvailabilityService');

const reservationService = {
  getReservationsForUser(authUser, viewModeParam) {
    let rows = [];
    const viewMode = viewModeParam || authUser.role;
    if (authUser.role === 'admin' && viewMode === 'admin') {
      rows = reservationRepository.findAll();
    } else if (viewMode === 'host') {
      rows = reservationRepository.findByHostId(authUser.id);
    } else {
      rows = reservationRepository.findByGuestId(authUser.id);
    }
    return { status: 200, data: { reservations: rows.map(enrichReservation) } };
  },

  createReservationWithPayment(authUser, body) {
    const { listingId, checkIn, checkOut, adults, children, guestNote, paymentDetails } = body;
    const row = listingRepository.findById(listingId);
    if (!row) {
      return { status: 404, data: { error: 'İlan bulunamadı.' } };
    }
    const listing = enrichListing(row);

    if (Number(listing.hostId) === Number(authUser.id)) {
      return {
        status: 403,
        data: { error: 'Kendi ilanınıza rezervasyon yapamazsınız.' }
      };
    }

    const calc = calculateDynamicPricing(listing, checkIn, checkOut, adults, children);
    if (!calc.valid) {
      return { status: 409, data: calc };
    }

    const cardNumberRaw = String((paymentDetails && paymentDetails.cardNumber) || '').replace(/\s+/g, '');
    const simulateFailure = paymentDetails && paymentDetails.simulateFailure === true;

    if (simulateFailure || cardNumberRaw.endsWith('0000')) {
      return {
        status: 402,
        data: {
          paymentStatus: 'failed',
          error: 'Banka provizyon reddi: Kart limiti yetersiz veya 3D Secure doğrulaması başarısız oldu (Ödeme Durumu: Başarısız).'
        }
      };
    }

    const now = new Date().toISOString();
    const reservationCode = `STN-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const initialStatus = body.instantConfirm ? 'confirmed' : 'pending';

    const createdRes = reservationRepository.createReservation({
      reservationCode,
      listingId: listing.id,
      guestId: authUser.id,
      hostId: listing.hostId,
      checkIn,
      checkOut,
      nights: calc.nights,
      adults: Number(adults) || 2,
      children: Number(children) || 0,
      nightlyBreakdownJson: JSON.stringify(calc.nightlyBreakdown),
      accommodationTotal: calc.accommodationTotal,
      cleaningFee: calc.cleaningFee,
      serviceFee: calc.serviceFee,
      taxAmount: calc.taxAmount,
      totalPrice: calc.totalPrice,
      hostNetPayout: calc.hostNetPayout,
      status: initialStatus,
      guestNote: guestNote || '',
      createdAt: now
    });

    const iyz = (paymentDetails && paymentDetails.iyzicoResult) || null;
    const trxCode = (iyz && iyz.transactionCode) || `TRX-${Math.floor(100000 + Math.random() * 900000)}`;
    const invNo = `FAT2026000${Math.floor(200 + Math.random() * 799)}`;
    const last4 = cardNumberRaw.slice(-4) || '0006';
    const first4 = cardNumberRaw.slice(0, 4) || '5526';
    const cardBrand = (iyz && iyz.cardBrand) || (first4.startsWith('4') ? 'Visa' : 'Mastercard');
    const cardMasked = (iyz && iyz.cardMasked) || `${first4} **** **** ${last4}`;
    const cardHolder = ((paymentDetails && paymentDetails.cardHolder) || authUser.name).toUpperCase();
    const installments = Number((iyz && iyz.installment) || (paymentDetails && paymentDetails.installments) || 1);
    const platformCommission = calc.totalPrice - calc.hostNetPayout - calc.taxAmount;

    paymentRepository.createPayment({
      transactionCode: trxCode,
      invoiceNo: invNo,
      reservationId: createdRes.id,
      guestId: authUser.id,
      hostId: listing.hostId,
      amount: calc.totalPrice,
      hostPayout: calc.hostNetPayout,
      platformCommission,
      taxAmount: calc.taxAmount,
      cardHolder,
      cardMasked,
      cardBrand,
      installments,
      iyzicoPaymentId: (iyz && iyz.paymentId) || '',
      iyzicoTransactionId: (iyz && iyz.paymentTransactionId) || '',
      paymentProvider: (iyz && iyz.provider) || 'staynova',
      createdAt: now
    });

    return {
      status: 201,
      data: {
        message: 'Rezervasyon ve ödeme işlemi başarıyla tamamlandı!',
        reservation: enrichReservation(createdRes)
      }
    };
  },

  updateReservationStatus(authUser, id, body) {
    const r = reservationRepository.findById(id);
    if (!r) {
      return { status: 404, data: { error: 'Rezervasyon bulunamadı.' } };
    }

    const { status, reason } = body;

    if (status === 'cancelled') {
      if (r.guest_id !== authUser.id && r.host_id !== authUser.id && authUser.role !== 'admin') {
        return { status: 403, data: { error: 'Bu rezervasyonu iptal etme yetkiniz yok.' } };
      }
      const listing = listingRepository.findById(r.listing_id);
      const policy = listing ? listing.cancellation_policy : 'esnek';
      let refundRatio = 1.0;
      if (r.guest_id === authUser.id && authUser.role !== 'admin') {
        if (policy === 'esnek') refundRatio = 1.0;
        else if (policy === 'orta') refundRatio = 0.75;
        else if (policy === 'kati') refundRatio = 0.50;
      }
      const refundAmount = Math.round(r.total_price * refundRatio);
      const hostNetPayout = Math.max(0, r.total_price - refundAmount);
      const cancelReason = reason || `İptal Politikası (${policy.toUpperCase()}) kapsamında iptal edildi (%${Math.round(refundRatio * 100)} iade).`;

      const updated = reservationRepository.cancelReservation(id, {
        cancelReason,
        refundAmount,
        hostNetPayout
      });

      paymentRepository.refundPaymentByReservationId(id, {
        refundAmount,
        hostPayout: hostNetPayout
      });

      return {
        status: 200,
        data: {
          message: `Rezervasyon iptal edildi. Takvim otomatik olarak serbest bırakıldı ve ${refundAmount.toLocaleString('tr-TR')} ₺ iade işlemi başlatıldı.`,
          reservation: enrichReservation(updated)
        }
      };
    }

    if (['confirmed', 'completed', 'disputed'].includes(status)) {
      if (['confirmed', 'completed'].includes(status) && r.host_id !== authUser.id && authUser.role !== 'admin') {
        return { status: 403, data: { error: 'Konaklamayı onaylama veya tamamlama işlemi yalnızca ev sahibi tarafından yapılabilir.' } };
      }
      const updated = reservationRepository.updateStatus(id, status);
      const statusLabels = {
        confirmed: 'Onaylandı',
        completed: 'Tamamlandı (Misafir artık değerlendirme ve puanlama yapabilir)',
        disputed: 'Anlaşmazlık Bildirildi (Admin İncelemesinde)'
      };
      return {
        status: 200,
        data: {
          message: `Rezervasyon durumu güncellendi: ${statusLabels[status]}`,
          reservation: enrichReservation(updated)
        }
      };
    }

    return { status: 400, data: { error: 'Geçersiz rezervasyon durumu.' } };
  }
};

module.exports = { reservationService };

