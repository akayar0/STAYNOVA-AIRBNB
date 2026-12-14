// backend/modules/06-degerlendirme-ve-yorum/reviewRoutes.js — KATMAN 4: Yorum & Puanlama Rotaları (2. Kişi - AU | AIR-54)
const { reviewController } = require('../../layers/03-presentation-controllers/06-reviewController');

async function handleReviewRoutes(req, pathname, method, parseBody, sendJson) {
  const listMatch = pathname.match(/^\/api\/reviews\/listing\/(\d+)$/);
  if (listMatch && method === 'GET') {
    const result = reviewController.handleGetByListing(Number(listMatch[1]));
    sendJson(result.status, result.data);
    return true;
  }

  if (pathname === '/api/reviews' && method === 'POST') {
    const body = await parseBody(req);
    const result = reviewController.handleSubmit(req, body);
    sendJson(result.status, result.data);
    return true;
  }

  const replyMatch = pathname.match(/^\/api\/reviews\/(\d+)\/reply$/);
  if (replyMatch && method === 'PUT') {
    const body = await parseBody(req);
    const result = reviewController.handleReply(req, Number(replyMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  const reportMatch = pathname.match(/^\/api\/reviews\/(\d+)\/report$/);
  if (reportMatch && method === 'POST') {
    const body = await parseBody(req);
    const result = reviewController.handleReport(req, Number(reportMatch[1]), body);
    sendJson(result.status, result.data);
    return true;
  }

  return false;
}

module.exports = { handleReviewRoutes };
