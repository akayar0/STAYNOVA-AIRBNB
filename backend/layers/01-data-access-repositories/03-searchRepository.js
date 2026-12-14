// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 3. Arama ve Filtreleme
const { db } = require('../../db');

const searchRepository = {
  getAllRawListings() {
    return db.prepare('SELECT * FROM listings ORDER BY id DESC').all();
  }
};

module.exports = { searchRepository };

