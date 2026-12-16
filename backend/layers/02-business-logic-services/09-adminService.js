// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 9. Admin Yönetimi
const { adminRepository } = require('../01-data-access-repositories/09-adminRepository');
const { userRepository } = require('../01-data-access-repositories/01-userRepository');
const { reviewService } = require('./06-reviewService');
const { formatUser } = require('../../middleware/authMiddleware');
const { enrichListing, enrichReservation } = require('../../services/pricingAndAvailabilityService');

const adminService = {
  getDashboardData() {
    const users = adminRepository.getAllUsers().map(formatUser);
    const listings = adminRepository.getAllListings().map(enrichListing);
    const reservations = adminRepository.getAllReservations().map(enrichReservation);
    const allReviews = adminRepository.getAllReviewsWithDetails();

    const activeListingsCount = listings.filter(l => l.status === 'active').length;
    const pendingListingsCount = listings.filter(l => l.status === 'pending_approval').length;
    const completedReservationsCount = reservations.filter(r => r.status === 'completed').length;
    const activeReservationsCount = reservations.filter(r => ['confirmed', 'pending'].includes(r.status)).length;
    const totalRevenue = reservations
      .filter(r => r.status !== 'cancelled')
      .reduce((sum, r) => sum + r.totalPrice, 0);
    const platformNetCommission = reservations
      .filter(r => r.status !== 'cancelled')
      .reduce((sum, r) => sum + r.serviceFee + (r.accommodationTotal + r.cleaningFee - r.hostNetPayout), 0);

    const monthlyAnalytics = [
      // 2025 Yılı (En eski kurulum döneminden itibaren)
      { ym: '2025-01', year: 2025, monthNum: 1, month: 'Oca 2025', revenue: 18400, reservations: 2, newUsers: 9 },
      { ym: '2025-02', year: 2025, monthNum: 2, month: 'Şub 2025', revenue: 21900, reservations: 2, newUsers: 11 },
      { ym: '2025-03', year: 2025, monthNum: 3, month: 'Mar 2025', revenue: 27600, reservations: 3, newUsers: 14 },
      { ym: '2025-04', year: 2025, monthNum: 4, month: 'Nis 2025', revenue: 34200, reservations: 3, newUsers: 16 },
      { ym: '2025-05', year: 2025, monthNum: 5, month: 'May 2025', revenue: 43800, reservations: 4, newUsers: 19 },
      { ym: '2025-06', year: 2025, monthNum: 6, month: 'Haz 2025', revenue: 69500, reservations: 6, newUsers: 24 },
      { ym: '2025-07', year: 2025, monthNum: 7, month: 'Tem 2025', revenue: 108400, reservations: 9, newUsers: 33 },
      { ym: '2025-08', year: 2025, monthNum: 8, month: 'Ağu 2025', revenue: 124600, reservations: 11, newUsers: 39 },
      { ym: '2025-09', year: 2025, monthNum: 9, month: 'Eyl 2025', revenue: 81300, reservations: 7, newUsers: 26 },
      { ym: '2025-10', year: 2025, monthNum: 10, month: 'Eki 2025', revenue: 64900, reservations: 6, newUsers: 22 },
      { ym: '2025-11', year: 2025, monthNum: 11, month: 'Kas 2025', revenue: 52100, reservations: 5, newUsers: 18 },
      { ym: '2025-12', year: 2025, monthNum: 12, month: 'Ara 2025', revenue: 74800, reservations: 6, newUsers: 27 },
      // 2026 Yılı (Güncel döneme kadar)
      { ym: '2026-01', year: 2026, monthNum: 1, month: 'Oca 2026', revenue: 41200, reservations: 4, newUsers: 17 },
      { ym: '2026-02', year: 2026, monthNum: 2, month: 'Şub 2026', revenue: 39800, reservations: 3, newUsers: 15 },
      { ym: '2026-03', year: 2026, monthNum: 3, month: 'Mar 2026', revenue: 46500, reservations: 4, newUsers: 20 },
      { ym: '2026-04', year: 2026, monthNum: 4, month: 'Nis 2026', revenue: 54900, reservations: 5, newUsers: 23 },
      { ym: '2026-05', year: 2026, monthNum: 5, month: 'May 2026', revenue: 68500, reservations: 6, newUsers: 25 },
      { ym: '2026-06', year: 2026, monthNum: 6, month: 'Haz 2026', revenue: 94200, reservations: 8, newUsers: 32 },
      { ym: '2026-07', year: 2026, monthNum: 7, month: 'Tem 2026', revenue: 142000, reservations: 11, newUsers: 44 },
      { ym: '2026-08', year: 2026, monthNum: 8, month: 'Ağu 2026', revenue: 168500, reservations: 14, newUsers: 56 },
      { ym: '2026-09', year: 2026, monthNum: 9, month: 'Eyl 2026', revenue: 112400, reservations: 9, newUsers: 38 },
      { ym: '2026-10', year: 2026, monthNum: 10, month: 'Eki 2026', revenue: 126800, reservations: 10, newUsers: 47 },
      { ym: '2026-11', year: 2026, monthNum: 11, month: 'Kas 2026', revenue: 138900, reservations: 11, newUsers: 53 },
      { ym: '2026-12', year: 2026, monthNum: 12, month: 'Ara 2026', revenue: totalRevenue, reservations: reservations.length, newUsers: 64 }
    ];

    return {
      status: 200,
      data: {
        stats: {
          totalUsers: users.length,
          activeListingsCount,
          pendingListingsCount,
          completedReservationsCount,
          activeReservationsCount,
          totalReservationsCount: reservations.length,
          totalRevenue,
          platformNetCommission,
          flaggedReviewsCount: allReviews.filter(rv => rv.status === 'flagged').length
        },
        monthlyAnalytics,
        users,
        listings,
        reservations,
        reviews: allReviews.map(rv => ({
          id: rv.id,
          reservationId: rv.reservation_id,
          listingId: rv.listing_id,
          listingTitle: rv.listing_title,
          guestId: rv.guest_id,
          guestName: rv.guest_name,
          guestEmail: rv.guest_email,
          cleanlinessRating: Number(rv.cleanliness_rating || 5),
          locationRating: Number(rv.location_rating || 5),
          communicationRating: Number(rv.communication_rating || 5),
          accuracyRating: Number(rv.accuracy_rating || 5),
          checkinRating: Number(rv.checkin_rating || 5),
          valueRating: Number(rv.value_rating || 5),
          safetyRating: Number(rv.safety_rating || 5),
          overallRating: Number(rv.overall_rating || 5),
          comment: rv.comment,
          status: rv.status,
          reportReason: rv.report_reason || '',
          createdAt: rv.created_at
        }))
      }
    };
  },

  updateUserByAdmin(targetId, body) {
    const targetUser = userRepository.findById(targetId);
    if (!targetUser) {
      return { status: 404, data: { error: 'Kullanıcı bulunamadı.' } };
    }
    const newRole = body.role || targetUser.role;
    const newStatus = body.status || targetUser.status;
    const newReason = body.statusReason !== undefined
      ? body.statusReason
      : (newStatus === 'active' ? '' : (targetUser.status_reason || ''));
    adminRepository.updateUserRoleAndStatus(targetId, {
      role: newRole,
      status: newStatus,
      statusReason: newReason
    });
    return {
      status: 200,
      data: { message: `${targetUser.name} kullanıcısının yetki ve hesap durumu güncellendi.` }
    };
  },

  moderateListingByAdmin(listingId, body) {
    const { status, moderationNote } = body;
    adminRepository.moderateListing(listingId, { status, moderationNote });
    if (status === 'rejected') {
      const { db } = require('../../db');
      const l = db.prepare('SELECT id, host_id, title FROM listings WHERE id = ?').get(Number(listingId));
      if (l && l.host_id) {
        reviewService.pushHostAlert(l.host_id, {
          listingId: l.id,
          listingTitle: l.title,
          action: 'removed',
          warningNumber: 1,
          reasons: moderationNote ? [String(moderationNote)] : ['İlan yönetici moderasyonundan geçemedi / yayından kaldırıldı.'],
          customNote: '',
          summary: String(moderationNote || 'İlanınız yayından kaldırıldı.')
        });
      }
    }
    return {
      status: 200,
      data: { message: `İlan moderasyon durumu (${status}) olarak güncellendi.` }
    };
  },

  moderateReviewByAdmin(reviewId, body) {
    const { status } = body;
    if (status === 'removed') {
      adminRepository.deleteReview(reviewId);
      return {
        status: 200,
        data: { message: 'Uygunsuz/spam yorum moderatör tarafından kalıcı olarak kaldırıldı.' }
      };
    } else {
      adminRepository.approveReview(reviewId);
      return {
        status: 200,
        data: { message: 'Yorum incelendi ve onaylandı.' }
      };
    }
  },

  triggerListingQualityEnforcement(listingId) {
    const res = reviewService.evaluateListingQualityAndWarnings(listingId, null);
    if (!res.triggered) {
      return {
        status: 200,
        data: { message: 'Bu ilan 2,5 yıldız eşiğinin üzerinde; ihtar veya kaldırma gerekmiyor.', qualityAction: res }
      };
    }
    return {
      status: 200,
      data: {
        message: res.action === 'auto_removed'
          ? `Tekrarlanan düşük puanlar (${res.criteriaSummary}) nedeniyle ilan otomatik olarak yayından kaldırıldı ve ev sahibine bildirildi.`
          : `Düşük puanlar (${res.criteriaSummary}) nedeniyle ev sahibine otomatik kalite ihtarı (#${res.warningCount}) gönderildi.`,
        qualityAction: res
      }
    };
  },

  executeListingQualityAction(listingId, body) {
    return reviewService.executeAdminListingQualityAction(listingId, body || {});
  }
};

module.exports = { adminService };

