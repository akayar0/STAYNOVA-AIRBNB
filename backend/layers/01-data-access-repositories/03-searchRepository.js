// backend/layers/01-data-access-repositories/03-searchRepository.js — KATMAN 1: Arama Veri Erişim (2. Kişi - AU | AIR-48)
const { db } = require('../../db');

const searchRepository = {
  getAllRawListings() {
    return db.prepare('SELECT * FROM listings ORDER BY id DESC').all();
  }
};

module.exports = { searchRepository };
