// KATMAN 3: KONTROLCÜ / SUNUM KATMANI (Presentation / Controller Layer) -> 3. Arama ve Filtreleme
const { searchService } = require('../02-business-logic-services/03-searchService');
const { sendJson } = require('../../middleware/authMiddleware');

const searchController = {
  async searchListings(req, res, parsedUrl) {
    const result = searchService.searchAndFilterListings(parsedUrl.searchParams);
    sendJson(res, result.status, result.data);
  }
};

module.exports = { searchController };

