// backend/layers/01-data-access-repositories/08-favoriteRepository.js — KATMAN 1: Favoriler Veri Erişim (2. Kişi - AU | AIR-22)
const { db, syncReadableExports } = require('../../db');

const favoriteRepository = {
  findByUser(userId) {
    return db.prepare(`
      SELECT f.id AS fav_id, f.note AS fav_note, f.created_at AS fav_created_at, l.*
      FROM favorites f
      INNER JOIN listings l ON l.id = f.listing_id
      WHERE f.user_id = ?
      ORDER BY f.id DESC
    `).all(Number(userId));
  },

  findByUserAndListing(userId, listingId) {
    return db.prepare('SELECT * FROM favorites WHERE user_id = ? AND listing_id = ?').get(Number(userId), Number(listingId)) || null;
  },

  addFavorite({ userId, listingId, note = '', createdAt }) {
    db.prepare('INSERT INTO favorites (user_id, listing_id, note, created_at) VALUES (?, ?, ?, ?)').run(
      Number(userId),
      Number(listingId),
      note,
      createdAt
    );
    syncReadableExports();
  },

  removeById(id) {
    db.prepare('DELETE FROM favorites WHERE id = ?').run(Number(id));
    syncReadableExports();
  }
};

module.exports = { favoriteRepository };
