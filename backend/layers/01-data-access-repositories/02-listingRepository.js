// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 2. İlan Yönetimi
const { db } = require('../../db');

const listingRepository = {
  findById(id) {
    return db.prepare('SELECT * FROM listings WHERE id = ?').get(Number(id));
  },

  findAll() {
    return db.prepare('SELECT * FROM listings ORDER BY id DESC').all();
  },

  createListing(data) {
    const result = db.prepare(`
      INSERT INTO listings (
        host_id, title, description, property_type, category_label,
        city, district, neighborhood, address, lat, lng,
        base_price, cleaning_fee, max_adults, max_children, bedrooms, beds, bathrooms,
        amenities_json, photos_json, seasonal_multipliers_json, blocked_dates_json,
        cancellation_policy, status, moderation_note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.hostId,
      data.title,
      data.description,
      data.propertyType,
      data.categoryLabel,
      data.city,
      data.district,
      data.neighborhood,
      data.address,
      data.lat,
      data.lng,
      data.basePrice,
      data.cleaningFee,
      data.maxAdults,
      data.maxChildren,
      data.bedrooms,
      data.beds,
      data.bathrooms,
      data.amenitiesJson,
      data.photosJson,
      data.seasonalMultipliersJson,
      data.blockedDatesJson,
      data.cancellationPolicy,
      data.status,
      data.moderationNote,
      data.createdAt
    );
    return this.findById(result.lastInsertRowid);
  },

  updateListing(id, data) {
    db.prepare(`
      UPDATE listings SET
        title = ?, description = ?, property_type = ?, category_label = ?,
        city = ?, district = ?, neighborhood = ?, address = ?,
        base_price = ?, cleaning_fee = ?, max_adults = ?, max_children = ?,
        bedrooms = ?, beds = ?, bathrooms = ?,
        amenities_json = ?, photos_json = ?, seasonal_multipliers_json = ?,
        blocked_dates_json = ?, cancellation_policy = ?, status = ?, moderation_note = ?
      WHERE id = ?
    `).run(
      data.title,
      data.description,
      data.propertyType,
      data.categoryLabel,
      data.city,
      data.district,
      data.neighborhood,
      data.address,
      data.basePrice,
      data.cleaningFee,
      data.maxAdults,
      data.maxChildren,
      data.bedrooms,
      data.beds,
      data.bathrooms,
      data.amenitiesJson,
      data.photosJson,
      data.seasonalMultipliersJson,
      data.blockedDatesJson,
      data.cancellationPolicy,
      data.status,
      data.moderationNote !== undefined ? data.moderationNote : '',
      Number(id)
    );
    return this.findById(id);
  },

  deleteById(id) {
    db.prepare('DELETE FROM listings WHERE id = ?').run(Number(id));
  }
};

module.exports = { listingRepository };

