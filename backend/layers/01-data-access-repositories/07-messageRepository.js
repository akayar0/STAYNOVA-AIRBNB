// backend/layers/01-data-access-repositories/07-messageRepository.js — KATMAN 1: Mesajlaşma Veri Erişim (2. Kişi - AU | AIR-56)
const { db, syncReadableExports } = require('../../db');

const messageRepository = {
  findAllByUser(userId) {
    return db.prepare(`
      SELECT m.*, l.title AS listing_title, l.photos_json AS listing_photos_json,
             s.name AS sender_name, s.avatar AS sender_avatar,
             r.name AS receiver_name, r.avatar AS receiver_avatar
      FROM messages m
      LEFT JOIN listings l ON l.id = m.listing_id
      LEFT JOIN users s ON s.id = m.sender_id
      LEFT JOIN users r ON r.id = m.receiver_id
      WHERE m.sender_id = ? OR m.receiver_id = ?
      ORDER BY m.id ASC
    `).all(Number(userId), Number(userId));
  },

  createMessage(data) {
    const stmt = db.prepare(`
      INSERT INTO messages (thread_key, listing_id, sender_id, receiver_id, content, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `);
    const info = stmt.run(
      data.threadKey,
      data.listingId,
      data.senderId,
      data.receiverId,
      data.content,
      data.createdAt
    );
    syncReadableExports();
    return db.prepare('SELECT * FROM messages WHERE id = ?').get(info.lastInsertRowid);
  },

  markThreadAsRead(threadKey, receiverId) {
    db.prepare('UPDATE messages SET is_read = 1 WHERE thread_key = ? AND receiver_id = ?').run(threadKey, Number(receiverId));
    syncReadableExports();
  },

  toggleArchiveThread(threadKey, userId, archived) {
    const val = archived ? 1 : 0;
    db.prepare('UPDATE messages SET archived_by_sender = ? WHERE thread_key = ? AND sender_id = ?').run(val, threadKey, Number(userId));
    db.prepare('UPDATE messages SET archived_by_receiver = ? WHERE thread_key = ? AND receiver_id = ?').run(val, threadKey, Number(userId));
    syncReadableExports();
  }
};

module.exports = { messageRepository };
