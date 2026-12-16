// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 9. Admin Yönetimi Modülü
const { adminController } = require('../../layers/03-presentation-controllers/09-adminController');

async function handleAdminRoutes(req, res, pathname) {
  if (pathname === '/api/admin/dashboard' && req.method === 'GET') {
    await adminController.getDashboard(req, res);
    return true;
  }
  if (pathname.startsWith('/api/admin/users/') && req.method === 'PUT') {
    const targetId = Number(pathname.split('/')[4]);
    await adminController.updateUser(req, res, targetId);
    return true;
  }
  if (pathname.startsWith('/api/admin/listings/') && pathname.endsWith('/quality-check') && req.method === 'POST') {
    const listingId = Number(pathname.split('/')[4]);
    await adminController.enforceListingQuality(req, res, listingId);
    return true;
  }
  if (pathname.startsWith('/api/admin/listings/') && pathname.endsWith('/quality-action') && req.method === 'POST') {
    const listingId = Number(pathname.split('/')[4]);
    await adminController.executeListingQualityAction(req, res, listingId);
    return true;
  }
  if (pathname.startsWith('/api/admin/listings/') && pathname.endsWith('/moderate') && req.method === 'PUT') {
    const listingId = Number(pathname.split('/')[4]);
    await adminController.moderateListing(req, res, listingId);
    return true;
  }
  if (pathname.startsWith('/api/admin/reviews/') && pathname.endsWith('/moderate') && req.method === 'PUT') {
    const reviewId = Number(pathname.split('/')[4]);
    await adminController.moderateReview(req, res, reviewId);
    return true;
  }
  return false;
}

module.exports = { handleAdminRoutes };
