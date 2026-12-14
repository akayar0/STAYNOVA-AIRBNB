// backend/layers/02-business-logic-services/07-messageService.js — KATMAN 2: Mesajlaşma İş Mantığı (2. Kişi - AU | AIR-56)
const { messageRepository } = require('../01-data-access-repositories/07-messageRepository');

const messageService = {
  getThreadsForUser(authUser) {
    if (!authUser) {
      return { status: 401, data: { error: 'Mesajlarınızı görmek için giriş yapmanız gerekmektedir.' } };
    }
    const rows = messageRepository.findAllByUser(authUser.id);
    const threadMap = new Map();

    for (const row of rows) {
      const isSender = row.sender_id === authUser.id;
      const counterpartId = isSender ? row.receiver_id : row.sender_id;
      const counterpartName = isSender ? (row.receiver_name || 'Kullanıcı') : (row.sender_name || 'Kullanıcı');
      const counterpartAvatar = isSender ? (row.receiver_avatar || '') : (row.sender_avatar || '');
      const isArchived = isSender ? Boolean(row.archived_by_sender) : Boolean(row.archived_by_receiver);

      if (!threadMap.has(row.thread_key)) {
        threadMap.set(row.thread_key, {
          threadKey: row.thread_key,
          listingId: row.listing_id,
          listingTitle: row.listing_title || `İlan #${row.listing_id}`,
          counterpart: { id: counterpartId, name: counterpartName, avatar: counterpartAvatar },
          archived: isArchived,
          unreadCount: 0,
          lastMessageAt: row.created_at,
          lastMessageText: row.content,
          messages: []
        });
      }

      const t = threadMap.get(row.thread_key);
      t.messages.push({
        id: row.id,
        senderId: row.sender_id,
        receiverId: row.receiver_id,
        senderName: row.sender_name || 'Kullanıcı',
        content: row.content,
        isRead: Boolean(row.is_read),
        createdAt: row.created_at
      });
      if (!isSender && !row.is_read) t.unreadCount += 1;
      t.lastMessageAt = row.created_at;
      t.lastMessageText = row.content;
      t.archived = isArchived;
    }

    const threads = Array.from(threadMap.values()).sort((a, b) =>
      String(b.lastMessageAt || '').localeCompare(String(a.lastMessageAt || ''))
    );
    const totalUnread = threads.reduce((acc, t) => acc + t.unreadCount, 0);

    return { status: 200, data: { threads, totalUnread } };
  },

  sendMessage(authUser, body) {
    if (!authUser) {
      return { status: 401, data: { error: 'Mesaj göndermek için giriş yapmanız gerekmektedir.' } };
    }
    const { listingId, receiverId, content } = body;
    if (!listingId || !receiverId || !content || !String(content).trim()) {
      return { status: 400, data: { error: 'İlan, alıcı ve mesaj içeriği zorunludur.' } };
    }
    if (Number(receiverId) === authUser.id) {
      return { status: 400, data: { error: 'Kendinize mesaj gönderemezsiniz.' } };
    }

    const uMin = Math.min(authUser.id, Number(receiverId));
    const uMax = Math.max(authUser.id, Number(receiverId));
    const threadKey = `listing_${listingId}_u_${uMin}_${uMax}`;

    const created = messageRepository.createMessage({
      threadKey,
      listingId: Number(listingId),
      senderId: authUser.id,
      receiverId: Number(receiverId),
      content: String(content).trim(),
      createdAt: new Date().toISOString()
    });

    return { status: 201, data: { message: 'Mesajınız iletildi.', threadKey, record: created } };
  },

  markRead(authUser, threadKey) {
    if (!authUser) return { status: 401, data: { error: 'Yetkisiz erişim.' } };
    messageRepository.markThreadAsRead(threadKey, authUser.id);
    return { status: 200, data: { message: 'Sohbet okundu olarak işaretlendi.' } };
  },

  toggleArchive(authUser, threadKey, body) {
    if (!authUser) return { status: 401, data: { error: 'Yetkisiz erişim.' } };
    messageRepository.toggleArchiveThread(threadKey, authUser.id, Boolean(body.archived));
    return { status: 200, data: { message: body.archived ? 'Sohbet arşivlendi.' : 'Sohbet arşivden çıkarıldı.' } };
  }
};

module.exports = { messageService };
