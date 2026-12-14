// KATMAN 1: VERİ ERİŞİM KATMANI (Data Access Layer - Repository) -> 7. Mesajlaşma
const { db } = require('../../db');

const messageRepository = {
  findMessagesByUserId(userId) {
    return db.prepare(`
      SELECT m.*,
        s.name as sender_name, s.avatar as sender_avatar, s.role as sender_role,
        rc.name as receiver_name, rc.avatar as receiver_avatar, rc.role as receiver_role,
        l.title as listing_title, l.city as listing_city, l.district as listing_district, l.photos_json as listing_photos
      FROM messages m
      JOIN users s ON s.id = m.sender_id
      JOIN users rc ON rc.id = m.receiver_id
      JOIN listings l ON l.id = m.listing_id
      WHERE m.sender_id = ? OR m.receiver_id = ?
      ORDER BY m.created_at ASC
    `).all(Number(userId), Number(userId));
  },

  createMessage({ threadKey, listingId, senderId, receiverId, content, createdAt }) {
    db.prepare(`
      INSERT INTO messages (
        thread_key, listing_id, sender_id, receiver_id, content, is_read, archived_by_sender, archived_by_receiver, created_at
      ) VALUES (?, ?, ?, ?, ?, 0, 0, 0, ?)
    `).run(threadKey, Number(listingId), Number(senderId), Number(receiverId), content, createdAt);
  },

  updateArchiveStatus(threadKey, userId, archiveVal) {
    db.prepare('UPDATE messages SET archived_by_sender = ? WHERE thread_key = ? AND sender_id = ?').run(archiveVal, threadKey, Number(userId));
    db.prepare('UPDATE messages SET archived_by_receiver = ? WHERE thread_key = ? AND receiver_id = ?').run(archiveVal, threadKey, Number(userId));
  },

  markMessagesRead(userId, threadKey = null) {
    if (threadKey) {
      db.prepare('UPDATE messages SET is_read = 1 WHERE thread_key = ? AND receiver_id = ? AND is_read = 0').run(threadKey, Number(userId));
    } else {
      db.prepare('UPDATE messages SET is_read = 1 WHERE receiver_id = ? AND is_read = 0').run(Number(userId));
    }
  },

  deleteThread(threadKey, userId) {
    const result = db.prepare(`
      DELETE FROM messages
      WHERE thread_key = ? AND (sender_id = ? OR receiver_id = ?)
    `).run(threadKey, Number(userId), Number(userId));
    return result.changes || 0;
  }
};

module.exports = { messageRepository };

