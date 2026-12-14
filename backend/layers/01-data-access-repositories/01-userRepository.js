// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 1. Kullanıcı Yönetimi
const { db } = require('../../db');

const userRepository = {
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(String(email || '').trim().toLowerCase());
  },

  findById(id) {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(Number(id));
  },

  findAll() {
    return db.prepare('SELECT * FROM users ORDER BY id ASC').all();
  },

  createUser({ name, email, passwordHash, role, phone, avatar, bio, city, preferencesJson, createdAt }) {
    const result = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, phone, avatar, bio, city, preferences_json, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)
    `).run(name, email, passwordHash, role, phone, avatar, bio, city, preferencesJson, createdAt);
    return this.findById(result.lastInsertRowid);
  },

  updateStatus(userId, status) {
    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, Number(userId));
    return this.findById(userId);
  },

  updateResetCode(userId, resetCode) {
    db.prepare('UPDATE users SET reset_code = ? WHERE id = ?').run(resetCode, Number(userId));
  },

  updatePasswordAndClearReset(userId, passwordHash) {
    db.prepare('UPDATE users SET password_hash = ?, reset_code = NULL WHERE id = ?').run(passwordHash, Number(userId));
  },

  updateProfile(userId, { name, phone, avatar, bio, city, preferencesJson, role }) {
    db.prepare(`
      UPDATE users
      SET name = ?, phone = ?, avatar = ?, bio = ?, city = ?, preferences_json = ?, role = ?
      WHERE id = ?
    `).run(name, phone, avatar, bio, city, preferencesJson, role, Number(userId));
    return this.findById(userId);
  },

  deleteById(userId) {
    db.prepare('DELETE FROM users WHERE id = ?').run(Number(userId));
  }
};

module.exports = { userRepository };

