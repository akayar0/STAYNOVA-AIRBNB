// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 8. Favoriler
const { db } = require('../../db');

const favoriteRepository = {
  findByUserId(userId) {
    return db.prepare('SELECT * FROM favorites WHERE user_id = ? ORDER BY created_at DESC').all(Number(userId));
  },

  findByUserAndListing(userId, listingId) {
    return db.prepare('SELECT * FROM favorites WHERE user_id = ? AND listing_id = ?').get(Number(userId), Number(listingId));
  },

  addFavorite({ userId, listingId, note, createdAt }) {
    db.prepare('INSERT INTO favorites (user_id, listing_id, note, created_at) VALUES (?, ?, ?, ?)').run(
      Number(userId),
      Number(listingId),
      note || '',
      createdAt
    );
  },

  removeById(id) {
    db.prepare('DELETE FROM favorites WHERE id = ?').run(Number(id));
  }
};

module.exports = { favoriteRepository };

