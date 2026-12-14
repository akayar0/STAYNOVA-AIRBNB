// backend/modules/03-arama-ve-filtreleme/searchRoutes.js — KATMAN 4: Arama & Filtreleme Rotaları (2. Kişi - AU | AIR-48)
const { searchController } = require('../../layers/03-presentation-controllers/03-searchController');

async function handleSearchRoutes(req, pathname, method, parseBody, sendJson, parsedUrl) {
  if (pathname === '/api/search' && method === 'GET') {
    const result = searchController.handleSearch(parsedUrl);
    sendJson(result.status, result.data);
    return true;
  }

  return false;
}

module.exports = { handleSearchRoutes };
