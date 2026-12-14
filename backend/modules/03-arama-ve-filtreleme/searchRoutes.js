// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 3. Arama ve Filtreleme Modülü
const { searchController } = require('../../layers/03-presentation-controllers/03-searchController');

async function handleSearchRoutes(req, res, pathname, parsedUrl) {
  if (pathname === '/api/listings' && req.method === 'GET') {
    await searchController.searchListings(req, res, parsedUrl);
    return true;
  }
  return false;
}

module.exports = { handleSearchRoutes };
