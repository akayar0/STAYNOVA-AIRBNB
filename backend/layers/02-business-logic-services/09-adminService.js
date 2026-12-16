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
      { month: 'May 2026', revenue: 48500, reservations: 4, newUsers: 18 },
      { month: 'Haz 2026', revenue: 84200, reservations: 7, newUsers: 29 },
      { month: 'Tem 2026', revenue: 142000, reservations: 11, newUsers: 44 },
      { month: 'Ağu 2026', revenue: 168500, reservations: 14, newUsers: 56 },
      { month: 'Eyl 2026', revenue: 112400, reservations: 9, newUsers: 38 },
      { month: 'Eki 2026', revenue: totalRevenue, reservations: reservations.length, newUsers: 64 }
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
  }
};

module.exports = { adminService };

