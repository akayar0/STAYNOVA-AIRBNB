// ÖN YÜZ KATMAN 3: VERİ İLETİŞİM VE API SERVİS KATMANI (API Service Layer)
Object.assign(app, {
  async api(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    if (this.state.token) {
      headers['Authorization'] = `Bearer ${this.state.token}`;
    }
    const res = await fetch(path, {
      ...options,
      headers
    });
    const contentType = (res.headers && res.headers.get && res.headers.get('content-type')) || '';
    const isJson = contentType.toLowerCase().includes('application/json');
    const data = isJson ? await res.json().catch(() => ({})) : {};
    if (!res.ok) {
      const err = new Error(data.error || 'İşlem sırasında bir hata oluştu.');
      err.data = data;
      err.status = res.status;
      err.isJson = isJson;
      if (!isJson) err.isStaticFallback = true;
      throw err;
    }
    if (!isJson) {
      const err = new Error('Statik sunucu yanıtı algılandı.');
      err.isStaticFallback = true;
      err.isJson = false;
      throw err;
    }
    const method = (options.method || 'GET').toUpperCase();
    if (method !== 'GET') {
      try {
        localStorage.setItem('staynova_sync_ping', String(Date.now()));
      } catch (_) {}
    }
    return data;
  },

  async fetchMe() {
    try {
      const res = await this.api('/api/auth/me');
      this.state.user = res.user;
      this.state.jwtInfo = res.jwtInfo;
    } catch (_) {
      this.state.token = null;
      this.state.user = null;
      localStorage.removeItem('staynova_jwt');
    }
  },

  async refreshAllData() {
    await Promise.allSettled([
      this.loadListings(),
      this.loadFavorites(),
      this.loadReservations(),
      this.loadPayments(),
      this.loadMessages(),
      this.state.user && this.state.user.role === 'admin' ? this.loadAdminDashboard() : Promise.resolve()
    ]);
  },

  async loadListings() {
    try {
      const f = this.state.filters;
      const applied = this.state.appliedSearchBar || {
        location: '',
        checkIn: '',
        checkOut: '',
        adults: 2,
        children: 0
      };
      const params = new URLSearchParams();
      if (applied.location) params.set('location', applied.location);
      if (applied.checkIn) params.set('checkIn', applied.checkIn);
      if (applied.checkOut) params.set('checkOut', applied.checkOut);
      if (applied.adults) params.set('adults', applied.adults);
      if (applied.children) params.set('children', applied.children);
      if (f.minPrice > 0) params.set('minPrice', f.minPrice);
      if (f.maxPrice < 15000) params.set('maxPrice', f.maxPrice);
      if (f.propertyType && f.propertyType !== 'all') params.set('propertyType', f.propertyType);
      if (f.amenities && f.amenities.length > 0) params.set('amenities', f.amenities.join(','));
      if (f.sortBy) params.set('sortBy', f.sortBy);

      const [res, allRes] = await Promise.all([
        this.api(`/api/listings?${params.toString()}`),
        this.api('/api/listings?includeAll=true')
      ]);
      this.state.listings = (res && res.listings) || [];
      this.state.allListingsUnfiltered = (allRes && allRes.listings) || [];
      this.state.allListingsCatalog = this.state.allListingsUnfiltered.filter(l => l.status === 'active');
    } catch (e) {
      console.warn('loadListings hatası:', e);
    }
  },

  async loadFavorites() {
    if (!this.state.user) {
      this.state.favoriteIds = [];
      this.state.favorites = [];
      return;
    }
    try {
      const res = await this.api('/api/favorites');
      const validFavs = ((res && res.favorites) || []).filter(l => l && l.id);
      this.state.favorites = validFavs;
      this.state.favoriteIds = validFavs.map(l => l.id);
    } catch (e) {
      console.warn('loadFavorites hatası:', e);
      this.state.favorites = this.state.favorites || [];
      this.state.favoriteIds = this.state.favoriteIds || [];
    }
  },

  async loadReservations() {
    if (!this.state.user) return;
    try {
      const guestRes = await this.api('/api/reservations?mode=guest');
      this.state.reservations = (guestRes && guestRes.reservations) || [];

      if (['host', 'admin'].includes(this.state.user.role)) {
        const hostRes = await this.api('/api/reservations?mode=host');
        this.state.hostReservations = (hostRes && hostRes.reservations) || [];
      } else {
        this.state.hostReservations = [];
      }
    } catch (e) {
      console.warn('loadReservations hatası:', e);
      this.state.reservations = this.state.reservations || [];
      this.state.hostReservations = this.state.hostReservations || [];
    }
  },

  async loadPayments() {
    if (!this.state.user) return;
    try {
      const res = await this.api('/api/payments');
      this.state.payments = res || { guestTransactions: [], hostTransactions: [], allTransactions: [] };
    } catch (e) {
      console.warn('loadPayments hatası:', e);
      this.state.payments = this.state.payments || { guestTransactions: [], hostTransactions: [], allTransactions: [] };
    }
  },

  getSeenMessageIds() {
    if (!this.state.user || !this.state.user.id) return new Set();
    try {
      const raw = localStorage.getItem(`staynova_seen_msgs_${this.state.user.id}`);
      if (raw) return new Set(JSON.parse(raw).map(String));
    } catch (_) {}
    return new Set();
  },

  saveSeenMessageIds(seenSet) {
    if (!this.state.user || !this.state.user.id) return;
    try {
      localStorage.setItem(`staynova_seen_msgs_${this.state.user.id}`, JSON.stringify(Array.from(seenSet)));
    } catch (_) {}
  },

  async markAllMessagesAsRead() {
    if (!this.state.user) return;
    const seenSet = this.getSeenMessageIds();
    (this.state.threads || []).forEach(t => {
      t.unreadCount = 0;
      (t.messages || []).forEach(m => {
        if (m && m.id !== undefined) seenSet.add(String(m.id));
      });
    });
    this.saveSeenMessageIds(seenSet);
    try {
      await this.api('/api/messages/read', {
        method: 'PUT',
        body: JSON.stringify({})
      });
    } catch (_) {}
  },

  async loadMessages() {
    if (!this.state.user) {
      this.state.threads = [];
      this.state.activeThreadKey = null;
      return;
    }
    try {
      const res = await this.api('/api/messages');
      const threads = (res && res.threads) || [];
      const seenSet = this.getSeenMessageIds();
      const isViewingMessages = this.state.currentView === 'messages';

      threads.forEach(t => {
        const msgs = Array.isArray(t.messages) ? t.messages : [];
        if (isViewingMessages) {
          t.unreadCount = 0;
          msgs.forEach(m => {
            if (m && m.id !== undefined) seenSet.add(String(m.id));
          });
        } else if (seenSet.size > 0) {
          const unseenIncoming = msgs.filter(m => !m.isMine && !seenSet.has(String(m.id)));
          t.unreadCount = Math.min(Number(t.unreadCount || 0), unseenIncoming.length);
        }
      });

      this.state.threads = threads;
      if (isViewingMessages && threads.length > 0) {
        this.saveSeenMessageIds(seenSet);
      }

      const visibleThreads = threads.filter(t => Boolean(t.archived) === Boolean(this.state.showArchivedThreads));
      if (!this.state.activeThreadKey || !visibleThreads.some(t => t.threadKey === this.state.activeThreadKey)) {
        this.state.activeThreadKey = visibleThreads.length > 0 ? visibleThreads[0].threadKey : null;
      }
    } catch (e) {
      console.warn('loadMessages hatası:', e);
      this.state.threads = this.state.threads || [];
    }
  },

  async loadAdminDashboard() {
    if (!this.state.user || this.state.user.role !== 'admin') return;
    try {
      const res = await this.api('/api/admin/dashboard');
      this.state.adminData = res;
    } catch (e) {
      console.warn('loadAdminDashboard hatası:', e);
    }
  }
});

