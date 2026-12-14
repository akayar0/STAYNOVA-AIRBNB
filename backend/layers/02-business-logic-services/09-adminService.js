// backend/layers/02-business-logic-services/09-adminService.js — KATMAN 2: Admin Moderasyon & İstatistik Servisi (2. Kişi - AU | AIR-23)
const { adminRepository } = require('../01-data-access-repositories/09-adminRepository');
const { userRepository } = require('../01-data-access-repositories/01-userRepository');
const { listingRepository } = require('../01-data-access-repositories/02-listingRepository');
const { reservationService } = require('./04-reservationService');

const adminService = {
  getDashboardData() {
    const users = adminRepository.getAllUsers();
    const listings = adminRepository.getAllListings();
    const reservations = adminRepository.getAllReservations();
    const reviews = adminRepository.getAllReviews();
    const payments = adminRepository.getAllPayments();

    const paidPayments = payments.filter(p => p.payment_status === 'paid');
    const totalRevenue = paidPayments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalCommission = paidPayments.reduce((s, p) => s + Number(p.platform_commission || 0), 0);

    return {
      status: 200,
      data: {
        stats: {
          totalUsers: users.length,
          totalListings: listings.length,
          pendingListings: listings.filter(l => l.status === 'pending_approval').length,
          totalReservations: reservations.length,
          totalReviews: reviews.length,
          reportedReviews: reviews.filter(r => r.status === 'reported').length,
          totalRevenue,
          totalCommission
        },
        users,
        listings,
        reservations,
        reviews
      }
    };
  },

  updateUserByAdmin(targetId, body) {
    const targetUser = userRepository.findById(targetId);
    if (!targetUser) return { status: 404, data: { error: 'Kullanıcı bulunamadı.' } };
    adminRepository.updateUserRoleAndStatus(targetId, {
      role: body.role || targetUser.role,
      status: body.status || targetUser.status,
      statusReason: body.statusReason !== undefined ? body.statusReason : (targetUser.status_reason || '')
    });
    return { status: 200, data: { message: `${targetUser.name} kullanıcısının yetki/durum bilgileri güncellendi.` } };
  },

  moderateListing(listingId, body) {
    const listing = listingRepository.findById(listingId);
    if (!listing) return { status: 404, data: { error: 'İlan bulunamadı.' } };
    const nextStatus = body.status || 'active';
    const note = body.moderationNote || (nextStatus === 'active' ? 'Yönetici tarafından onaylandı.' : 'Yönetici kararıyla yayından kaldırıldı.');
    adminRepository.updateListingModeration(listingId, { status: nextStatus, moderationNote: note });
    return { status: 200, data: { message: `"${listing.title}" ilanı güncellendi (${nextStatus}).` } };
  },

  moderateReservation(adminUser, reservationId, body) {
    return reservationService.updateReservationStatus(adminUser, reservationId, body);
  },

  moderateReview(reviewId, body) {
    if (body.action === 'delete') {
      adminRepository.deleteReview(reviewId);
      return { status: 200, data: { message: 'Yorum kalıcı olarak silindi.' } };
    }
    adminRepository.updateReviewStatus(reviewId, body.status || 'approved');
    return { status: 200, data: { message: 'Yorum durumu güncellendi.' } };
  }
};

module.exports = { adminService };
