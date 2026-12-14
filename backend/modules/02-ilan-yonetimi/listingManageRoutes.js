// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 2. İlan Yönetimi Modülü
const { listingController } = require('../../layers/03-presentation-controllers/02-listingController');

async function handleListingManageRoutes(req, res, pathname) {
  if (pathname.startsWith('/api/listings/') && req.method === 'GET') {
    const id = Number(pathname.split('/')[3]);
    await listingController.getDetail(req, res, id);
    return true;
  }
  if (pathname === '/api/listings' && req.method === 'POST') {
    await listingController.create(req, res);
    return true;
  }
  if (pathname.startsWith('/api/listings/') && req.method === 'PUT') {
    const id = Number(pathname.split('/')[3]);
    await listingController.update(req, res, id);
    return true;
  }
  if (pathname.startsWith('/api/listings/') && req.method === 'DELETE') {
    const id = Number(pathname.split('/')[3]);
    await listingController.remove(req, res, id);
    return true;
  }
  return false;
}

module.exports = { handleListingManageRoutes };
