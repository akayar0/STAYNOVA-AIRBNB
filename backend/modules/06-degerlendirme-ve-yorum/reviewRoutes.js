// KATMAN 4: YÖNLENDİRME KATMANI (Routing Layer) -> 6. Değerlendirme ve Yorum Modülü
const { reviewController } = require('../../layers/03-presentation-controllers/06-reviewController');

async function handleReviewRoutes(req, res, pathname) {
  if (pathname === '/api/reviews' && req.method === 'POST') {
    await reviewController.createReview(req, res);
    return true;
  }
  if (pathname.startsWith('/api/reviews/') && pathname.endsWith('/reply') && req.method === 'PUT') {
    const reviewId = Number(pathname.split('/')[3]);
    await reviewController.replyToReview(req, res, reviewId);
    return true;
  }
  if (pathname.startsWith('/api/reviews/') && pathname.endsWith('/report') && req.method === 'POST') {
    const reviewId = Number(pathname.split('/')[3]);
    await reviewController.reportReview(req, res, reviewId);
    return true;
  }
  return false;
}

module.exports = { handleReviewRoutes };
