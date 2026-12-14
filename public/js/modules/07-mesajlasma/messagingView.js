// MODÜL 7: MESAJLAŞMA MODÜLÜ (Misafir <-> Ev Sahibi Doğrudan İletişim, Kronolojik Sohbet Geçmişi ve Arşivleme)
Object.assign(app, {
  openAskHostModal(listingId, hostId, hostName) {
    if (!this.state.user) {
      this.toast('Mesaj göndermek için lütfen giriş yapınız.', 'error');
      this.navigate('auth');
      return;
    }
    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:520px;">
          <h3 style="margin-bottom:8px;">💬 ${this.escapeHtml(hostName)} ile İletişime Geç</h3>
          <p style="font-size:0.84rem;color:var(--slate-500);margin-bottom:14px;">Rezervasyon öncesi veya sonrası mülk, giriş saatleri ve olanaklar hakkında doğrudan soru sorabilirsiniz.</p>
          <form onsubmit="event.preventDefault(); app.sendQuickMessage(${listingId}, ${hostId}, this.content.value)">
            <div class="form-group">
              <label>Mesajınız</label>
              <textarea name="content" rows="4" class="form-control" required placeholder="Merhaba, seçtiğimiz tarihlerde erken giriş imkanı ve otopark durumu hakkında bilgi alabilir miyim?"></textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" class="btn btn-outline" onclick="app.closeModal()">İptal</button>
              <button type="submit" class="btn btn-primary">Mesajı Gönder →</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async sendQuickMessage(listingId, receiverId, content) {
    try {
      const res = await this.api('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ listingId, receiverId, content })
      });
      this.closeModal();
      this.toast(res.message, 'success');
      await this.loadMessages();
      this.state.activeThreadKey = res.threadKey;
      this.navigate('messages');
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  switchMessageArchiveTab(showArchived) {
    this.state.showArchivedThreads = Boolean(showArchived);
    const list = (this.state.threads || []).filter(t => Boolean(t.archived) === Boolean(this.state.showArchivedThreads));
    this.state.activeThreadKey = list.length > 0 ? list[0].threadKey : null;
    this.renderAll();
  },

  renderMessagesView() {
    const allThreads = this.state.threads || [];
    const filteredThreads = allThreads.filter(t => Boolean(t.archived) === Boolean(this.state.showArchivedThreads));
    const activeThread = filteredThreads.find(t => t.threadKey === this.state.activeThreadKey) || filteredThreads[0] || null;

    return `
      <div class="messages-scenic-stage">
        <div class="messages-scenic-bg"></div>
        <div class="messages-scenic-veil"></div>

        <div class="messages-stage-header">
          <div>
            <h1 style="font-size:1.45rem;font-weight:700;margin:0;color:var(--slate-900);">Mesajlar</h1>
            <p style="color:var(--slate-600);font-size:0.86rem;margin:2px 0 0 0;">Ev sahipleri ve misafirlerle anlık iletişiminizi yönetin</p>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn ${!this.state.showArchivedThreads ? 'btn-dark' : 'btn-outline'} btn-sm"
                    style="border-radius:999px;padding:7px 16px;backdrop-filter:blur(10px);"
                    onclick="app.switchMessageArchiveTab(false)">
              Aktif Sohbetler (${allThreads.filter(t => !t.archived).length})
            </button>
            <button class="btn ${this.state.showArchivedThreads ? 'btn-dark' : 'btn-outline'} btn-sm"
                    style="border-radius:999px;padding:7px 16px;backdrop-filter:blur(10px);"
                    onclick="app.switchMessageArchiveTab(true)">
              Arşivlenenler (${allThreads.filter(t => t.archived).length})
            </button>
          </div>
        </div>

        <div class="chat-container">
          <div class="chat-sidebar">
            <div class="chat-sidebar-header">
              <span>Sohbetler</span>
              <span style="background:rgba(255,56,92,0.12);color:var(--brand);padding:2px 10px;border-radius:999px;font-size:0.76rem;">
                ${filteredThreads.length}
              </span>
            </div>
            <div style="overflow-y:auto;flex:1;padding:4px 0;">
              ${filteredThreads.length === 0 ? `
                <div style="padding:36px 20px;text-align:center;color:var(--slate-600);font-size:0.86rem;">
                  Bu sekmede henüz sohbet bulunmuyor.
                </div>
              ` : filteredThreads.map(t => {
                const cp = t.counterpart || { name: t.guestName || t.senderName || 'Kullanıcı', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80' };
                const cpAvatar = cp.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80';
                const cpName = cp.name || 'Kullanıcı';
                const timeStr = t.lastMessageAt ? String(t.lastMessageAt).slice(11, 16) : '';
                const listingTitle = t.listingTitle || 'Konaklama İlanı';
                const lastMsg = t.lastMessagePreview || t.lastMessage || '';
                return `
                <div class="chat-thread-item ${activeThread && activeThread.threadKey === t.threadKey ? 'active' : ''}"
                     onclick="app.state.activeThreadKey='${t.threadKey || ''}'; app.renderAll()">
                  <div class="chat-avatar-wrap">
                    <img src="${this.escapeHtml(cpAvatar)}" style="width:46px;height:46px;border-radius:50%;object-fit:cover;box-shadow:0 4px 10px rgba(0,0,0,0.1);" />
                    <span class="chat-online-dot"></span>
                  </div>
                  <div style="flex:1;overflow:hidden;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <strong style="font-size:0.9rem;color:var(--slate-900);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${this.escapeHtml(cpName)}</strong>
                      <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                        <span style="font-size:0.72rem;color:var(--slate-500);">${timeStr}</span>
                        <button type="button"
                                class="chat-thread-delete-btn"
                                title="Sohbeti Sil"
                                aria-label="Sohbeti Sil"
                                onclick="event.stopPropagation(); app.openDeleteThreadModal('${this.escapeHtml(t.threadKey || '')}')">
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div style="font-size:0.75rem;color:var(--brand);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;">
                      ${this.escapeHtml(listingTitle)}
                    </div>
                    <div style="font-size:0.8rem;color:var(--slate-600);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">
                      ${this.escapeHtml(lastMsg)}
                    </div>
                  </div>
                </div>
              `;}).join('')}
            </div>
          </div>

          <div class="chat-main">
            ${!activeThread ? `
              <div style="margin:auto;text-align:center;padding:32px;background:rgba(255,255,255,0.72);backdrop-filter:blur(16px);border-radius:24px;border:1px solid rgba(255,255,255,0.85);max-width:420px;box-shadow:0 16px 36px -10px rgba(15,23,42,0.12);">
                <div style="font-size:2.4rem;margin-bottom:10px;">💬</div>
                <div style="font-size:1.02rem;color:var(--slate-800);margin-bottom:6px;">Sohbet Seçilmedi</div>
                <p style="font-size:0.86rem;color:var(--slate-600);margin:0;">Soldan bir sohbet seçebilir veya ilan detayından "Ev Sahibine Soru Sor" butonunu kullanabilirsiniz.</p>
              </div>
            ` : (() => {
              const activeCp = activeThread.counterpart || { name: 'Kullanıcı', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80', id: 1 };
              const activeCover = activeThread.listingCover || activeThread.coverPhoto || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=300&q=80';
              const activeTitle = activeThread.listingTitle || 'Konaklama İlanı';
              const activeLoc = activeThread.listingLocation || '';
              const messages = Array.isArray(activeThread.messages) ? activeThread.messages : [];
              return `
              <div class="chat-main-header">
                <div style="display:flex;align-items:center;gap:12px;">
                  <img src="${this.escapeHtml(activeCover)}"
                       onclick="app.navigate('listing-detail', ${activeThread.listingId || 1})"
                       style="width:48px;height:48px;border-radius:12px;object-fit:cover;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.12);" />
                  <div>
                    <div style="font-size:0.98rem;color:var(--slate-900);display:flex;align-items:center;gap:6px;">
                      <strong>${this.escapeHtml(activeCp.name || 'Kullanıcı')}</strong>
                      <span style="width:7px;height:7px;border-radius:50%;background:#10b981;display:inline-block;"></span>
                    </div>
                    <div style="font-size:0.78rem;color:var(--slate-600);cursor:pointer;" onclick="app.navigate('listing-detail', ${activeThread.listingId || 1})">
                      ${this.escapeHtml(activeTitle)}${activeLoc ? ` · ${this.escapeHtml(activeLoc)}` : ''} →
                    </div>
                  </div>
                </div>
                <div class="chat-header-actions">
                  <button class="btn btn-outline btn-sm"
                          style="border-radius:999px;background:rgba(255,255,255,0.75);backdrop-filter:blur(10px);border:1px solid rgba(226,232,240,0.9);padding:7px 14px;"
                          onclick="app.toggleArchiveThread('${this.escapeHtml(activeThread.threadKey || '')}', ${!activeThread.archived})">
                    ${activeThread.archived ? 'Arşivden Çıkar' : 'Sohbeti Arşivle'}
                  </button>
                  <button type="button"
                          class="btn btn-sm chat-delete-btn"
                          title="Bu sohbeti kalıcı olarak sil"
                          onclick="app.openDeleteThreadModal('${this.escapeHtml(activeThread.threadKey || '')}')">
                    🗑️ Sohbeti Sil
                  </button>
                </div>
              </div>

              <div class="chat-messages-area" id="chatMessagesScrollArea">
                ${messages.map((m, idx) => `
                  <div class="msg-bubble ${m.isMine ? 'mine' : 'theirs'}" style="animation-delay:${Math.min(idx * 0.04, 0.28)}s;">
                    <div style="font-size:0.72rem;opacity:0.82;margin-bottom:4px;display:flex;justify-content:space-between;gap:12px;">
                      <span>${this.escapeHtml(m.senderName || (m.isMine ? 'Ben' : 'Kullanıcı'))}</span>
                      <span>${m.createdAt ? String(m.createdAt).slice(0, 16).replace('T', ' ') : ''}</span>
                    </div>
                    <div>${this.escapeHtml(m.content || '')}</div>
                  </div>
                `).join('')}
              </div>

              <form class="chat-glass-composer"
                    onsubmit="event.preventDefault(); app.sendChatReply(${activeThread.listingId || 1}, ${activeCp.id || 1}, this.messageText)">
                <div class="chat-glass-pill">
                  <input type="text"
                         name="messageText"
                         id="chatInputBox"
                         class="chat-glass-input"
                         autocomplete="off"
                         required
                         placeholder="Mesajınızı yazın ve Enter'a basın..." />
                  <button type="submit" class="chat-send-btn">
                    <span>Gönder</span>
                    <span class="chat-send-icon">➤</span>
                  </button>
                </div>
              </form>
            `;})()}
          </div>
        </div>
      </div>
    `;
  },

  async sendChatReply(listingId, receiverId, inputEl) {
    const text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = '';
    try {
      await this.api('/api/messages', {
        method: 'POST',
        body: JSON.stringify({ listingId, receiverId, content: text })
      });
      await this.loadMessages();
      this.renderAll();
      setTimeout(() => {
        const area = document.getElementById('chatMessagesScrollArea');
        if (area) area.scrollTop = area.scrollHeight;
        const input = document.getElementById('chatInputBox');
        if (input) input.focus();
      }, 30);
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async toggleArchiveThread(threadKey, archived) {
    if (!threadKey) return;
    try {
      const target = (this.state.threads || []).find(t => t.threadKey === threadKey);
      if (target) {
        target.archived = Boolean(archived);
      }
      const res = await this.api(`/api/messages/thread/${encodeURIComponent(threadKey)}/archive`, {
        method: 'PUT',
        body: JSON.stringify({ archived: Boolean(archived) })
      });
      await this.loadMessages();
      const remainingInTab = (this.state.threads || []).filter(
        t => Boolean(t.archived) === Boolean(this.state.showArchivedThreads)
      );
      this.state.activeThreadKey = remainingInTab.length > 0 ? remainingInTab[0].threadKey : null;
      this.toast((res && res.message) || (archived ? 'Sohbet arşivlendi.' : 'Sohbet arşivden çıkarıldı.'), 'success');
      this.renderAll();
    } catch (err) {
      this.toast(err.message || 'Arşivleme işlemi sırasında bir hata oluştu.', 'error');
    }
  },

  openDeleteThreadModal(threadKey) {
    if (!threadKey) return;
    const target = (this.state.threads || []).find(t => t.threadKey === threadKey);
    const cpName = (target && target.counterpart && target.counterpart.name) || 'bu kişi';
    const listingTitle = (target && target.listingTitle) || '';
    const modal = document.getElementById('modalContainer');
    if (!modal) {
      this.confirmDeleteThread(threadKey);
      return;
    }
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:440px;text-align:center;padding:28px 24px;border-radius:20px;">
          <div style="width:58px;height:58px;border-radius:50%;background:rgba(225,29,72,0.12);color:#e11d48;font-size:1.7rem;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;">
            🗑️
          </div>
          <h3 style="font-size:1.18rem;font-weight:700;color:var(--slate-900);margin-bottom:8px;">
            Sohbeti Silmek İstiyor musunuz?
          </h3>
          <p style="font-size:0.88rem;color:var(--slate-600);line-height:1.55;margin-bottom:20px;">
            <strong>${this.escapeHtml(cpName)}</strong>${listingTitle ? ` (${this.escapeHtml(listingTitle)})` : ''} ile olan tüm mesaj geçmişi kalıcı olarak silinecektir. Bu işlem geri alınamaz.
          </p>
          <div style="display:flex;gap:10px;justify-content:center;">
            <button type="button" class="btn btn-outline" style="flex:1;" onclick="app.closeModal()">Vazgeç</button>
            <button type="button" class="btn btn-danger" style="flex:1;" onclick="app.confirmDeleteThread('${this.escapeHtml(threadKey)}')">🗑️ Evet, Sohbeti Sil</button>
          </div>
        </div>
      </div>
    `;
  },

  async confirmDeleteThread(threadKey) {
    if (!threadKey) return;
    this.closeModal();
    try {
      const res = await this.api(`/api/messages/thread/${encodeURIComponent(threadKey)}`, {
        method: 'DELETE'
      });
      await this.loadMessages();
      const remainingInTab = (this.state.threads || []).filter(
        t => Boolean(t.archived) === Boolean(this.state.showArchivedThreads)
      );
      this.state.activeThreadKey = remainingInTab.length > 0 ? remainingInTab[0].threadKey : null;
      this.toast((res && res.message) || 'Sohbet kalıcı olarak silindi.', 'success');
      this.renderAll();
    } catch (err) {
      this.toast(err.message || 'Sohbet silinirken bir hata oluştu.', 'error');
    }
  }
});

