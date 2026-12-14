// backend/layers/03-presentation-controllers/03-searchController.js — KATMAN 3: Arama Kontrolcü (2. Kişi - AU | AIR-48)
const { searchService } = require('../02-business-logic-services/03-searchService');

const searchController = {
  handleSearch(parsedUrl) {
    return searchService.searchAndFilterListings(parsedUrl.searchParams);
  }
};

module.exports = { searchController };
