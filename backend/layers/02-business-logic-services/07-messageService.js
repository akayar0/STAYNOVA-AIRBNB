// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 7. Mesajlaşma
const { messageRepository } = require('../01-data-access-repositories/07-messageRepository');
const { exportReadableDatabaseFiles } = require('../../db');

const messageService = {
  getUserThreads(authUser) {
    const rows = messageRepository.findMessagesByUserId(authUser.id);
    const threadsMap = new Map();

    for (const m of rows) {
      const isSender = m.sender_id === authUser.id;
      const otherUser = isSender
        ? { id: m.receiver_id, name: m.receiver_name, avatar: m.receiver_avatar, role: m.receiver_role }
        : { id: m.sender_id, name: m.sender_name, avatar: m.sender_avatar, role: m.sender_role };

      const isArchived = isSender ? Boolean(m.archived_by_sender) : Boolean(m.archived_by_receiver);
      let listingCover = '';
      try {
        const ph = JSON.parse(m.listing_photos || '[]');
        listingCover = (ph[0] || {}).url || '';
      } catch (_) {}

      if (!threadsMap.has(m.thread_key)) {
        threadsMap.set(m.thread_key, {
          threadKey: m.thread_key,
          listingId: m.listing_id,
          listingTitle: m.listing_title,
          listingLocation: `${m.listing_district}, ${m.listing_city}`,
          listingCover,
          counterpart: otherUser,
          archived: isArchived,
          unreadCount: 0,
          lastMessageAt: m.created_at,
          lastMessagePreview: m.content,
          messages: []
        });
      }
      const t = threadsMap.get(m.thread_key);
      t.lastMessageAt = m.created_at;
      t.lastMessagePreview = m.content;
      t.archived = isArchived;
      if (!isSender && !m.is_read) {
        t.unreadCount += 1;
      }
      t.messages.push({
        id: m.id,
        senderId: m.sender_id,
        senderName: m.sender_name,
        senderAvatar: m.sender_avatar,
        receiverId: m.receiver_id,
        content: m.content,
        createdAt: m.created_at,
        isMine: isSender
      });
    }

    const threads = Array.from(threadsMap.values()).sort((a, b) =>
      b.lastMessageAt.localeCompare(a.lastMessageAt)
    );

    return { status: 200, data: { threads } };
  },

  sendMessage(authUser, body) {
    const { listingId, receiverId, content } = body;
    if (!listingId || !receiverId || !content || !String(content).trim()) {
      return { status: 400, data: { error: 'Mesaj içeriği boş olamaz.' } };
    }

    const uMin = Math.min(authUser.id, Number(receiverId));
    const uMax = Math.max(authUser.id, Number(receiverId));
    const threadKey = `listing_${listingId}_u_${uMin}_${uMax}`;
    const now = new Date().toISOString();

    messageRepository.createMessage({
      threadKey,
      listingId: Number(listingId),
      senderId: authUser.id,
      receiverId: Number(receiverId),
      content: String(content).trim(),
      createdAt: now
    });

    // Yeni mesaj gönderildiğinde ilgili sohbeti her iki taraf için arşivden çıkar
    messageRepository.updateArchiveStatus(threadKey, authUser.id, 0);
    messageRepository.updateArchiveStatus(threadKey, Number(receiverId), 0);

    return {
      status: 201,
      data: {
        message: 'Mesajınız iletildi.',
        threadKey
      }
    };
  },

  archiveThread(authUser, threadKey, body) {
    const archiveVal = body.archived ? 1 : 0;
    messageRepository.updateArchiveStatus(threadKey, authUser.id, archiveVal);
    return {
      status: 200,
      data: {
        message: archiveVal ? 'Sohbet arşivlendi.' : 'Sohbet arşivden çıkarıldı.',
        archived: Boolean(archiveVal)
      }
    };
  },

  markMessagesRead(authUser, body = {}) {
    const threadKey = body && body.threadKey ? String(body.threadKey) : null;
    messageRepository.markMessagesRead(authUser.id, threadKey);
    return {
      status: 200,
      data: {
        message: 'Mesajlar okundu olarak işaretlendi.'
      }
    };
  },

  deleteThread(authUser, threadKey) {
    if (!threadKey) {
      return { status: 400, data: { error: 'Geçersiz sohbet anahtarı.' } };
    }
    const deletedCount = messageRepository.deleteThread(threadKey, authUser.id);
    if (typeof exportReadableDatabaseFiles === 'function') {
      exportReadableDatabaseFiles();
    }
    return {
      status: 200,
      data: {
        message: 'Sohbet kalıcı olarak silindi.',
        deletedCount
      }
    };
  }
};

module.exports = { messageService };

