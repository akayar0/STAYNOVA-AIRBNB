// Çekirdek Durum (State), API İstemcisi, Navigasyon ve Ortak Yardımcılar
const app = {
  state: {
    token: localStorage.getItem('staynova_jwt') || null,
    user: null,
    jwtInfo: null,
    currentView: 'explore',
    listings: [],
    selectedListing: null,
    favoriteIds: [],
    favorites: [],
    reservations: [],
    hostReservations: [],
    payments: { guestTransactions: [], hostTransactions: [], allTransactions: [] },
    threads: [],
    activeThreadKey: null,
    showArchivedThreads: false,
    adminData: null,
    adminTab: 'overview',
    filters: {
      location: '',
      checkIn: '',
      checkOut: '',
      adults: 2,
      children: 0,
      minPrice: 0,
      maxPrice: 15000,
      propertyType: 'all',
      amenities: [],
      sortBy: 'featured',
      showMap: false
    },
    bookingDraft: {
      checkIn: '2026-11-16',
      checkOut: '2026-11-19',
      adults: 2,
      children: 0,
      guestNote: '',
      calcResult: null
    },
    wizardStep: 1,
    wizardData: null,
    authPortal: {
      activeRole: 'guest',
      registerRole: 'guest'
    }
  },

  async init() {
    if (this.state.token) {
      await this.fetchMe();
      if (this.state.user && this.state.user.role === 'admin') {
        this.state.token = null;
        this.state.user = null;
        this.state.jwtInfo = null;
      }
    }
    await this.refreshAllData();
    this.renderAll();
  },

  logout() {
    this.state.token = null;
    this.state.user = null;
    this.state.jwtInfo = null;
    this.state.favoriteIds = [];
    this.state.favorites = [];
    this.state.reservations = [];
    this.state.hostReservations = [];
    this.state.threads = [];
    localStorage.removeItem('staynova_jwt');
    this.toast('Oturumunuz güvenli bir şekilde kapatıldı.', 'info');
    this.navigate('auth');
  },

  openAuthPortal(role = 'guest') {
    this.state.authPortal.activeRole = role === 'host' ? 'host' : 'guest';
    this.state.authPortal.registerRole = this.state.authPortal.activeRole;
    this.navigate('auth');
  },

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
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'İşlem sırasında bir hata oluştu.');
      err.data = data;
      err.status = res.status;
      throw err;
    }
    return data;
  },

  toast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    const icon = type === 'error' ? '⚠️' : type === 'success' ? '✅' : '✦';
    item.innerHTML = `<span>${icon}</span><span>${this.escapeHtml(message)}</span>`;
    container.appendChild(item);
    setTimeout(() => {
      item.style.opacity = '0';
      setTimeout(() => item.remove(), 250);
    }, 3800);
  },

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  formatPrice(val) {
    const num = Number(val) || 0;
    const prefCurrency = (this.state.user && this.state.user.preferences && this.state.user.preferences.currency) || 'TRY';
    if (prefCurrency === 'EUR') {
      return `€${Math.round(num / 38).toLocaleString('tr-TR')}`;
    }
    if (prefCurrency === 'USD') {
      return `$${Math.round(num / 35).toLocaleString('tr-TR')}`;
    }
    return `${Math.round(num).toLocaleString('tr-TR')} ₺`;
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
    await Promise.all([
      this.loadListings(),
      this.loadFavorites(),
      this.loadReservations(),
      this.loadPayments(),
      this.loadMessages(),
      this.state.user && this.state.user.role === 'admin' ? this.loadAdminDashboard() : Promise.resolve()
    ]);
  },

  async loadListings() {
    const f = this.state.filters;
    const params = new URLSearchParams();
    if (f.location) params.set('location', f.location);
    if (f.checkIn) params.set('checkIn', f.checkIn);
    if (f.checkOut) params.set('checkOut', f.checkOut);
    if (f.adults) params.set('adults', f.adults);
    if (f.children) params.set('children', f.children);
    if (f.minPrice > 0) params.set('minPrice', f.minPrice);
    if (f.maxPrice < 15000) params.set('maxPrice', f.maxPrice);
    if (f.propertyType && f.propertyType !== 'all') params.set('propertyType', f.propertyType);
    if (f.amenities.length > 0) params.set('amenities', f.amenities.join(','));
    if (f.sortBy) params.set('sortBy', f.sortBy);

    const res = await this.api(`/api/listings?${params.toString()}`);
    this.state.listings = res.listings || [];
  },

  async loadFavorites() {
    if (!this.state.user) {
      this.state.favoriteIds = [];
      this.state.favorites = [];
      return;
    }
    const res = await this.api('/api/favorites');
    this.state.favoriteIds = res.favoriteIds || [];
    this.state.favorites = res.favorites || [];
  },

  async loadReservations() {
    if (!this.state.user) return;
    const guestRes = await this.api('/api/reservations?mode=guest');
    this.state.reservations = guestRes.reservations || [];

    if (['host', 'admin'].includes(this.state.user.role)) {
      const hostRes = await this.api('/api/reservations?mode=host');
      this.state.hostReservations = hostRes.reservations || [];
    } else {
      this.state.hostReservations = [];
    }
  },

  async loadPayments() {
    if (!this.state.user) return;
    const res = await this.api('/api/payments');
    this.state.payments = res;
  },

  async loadMessages() {
    if (!this.state.user) return;
    const res = await this.api('/api/messages');
    this.state.threads = res.threads || [];
    if (!this.state.activeThreadKey && this.state.threads.length > 0) {
      this.state.activeThreadKey = this.state.threads[0].threadKey;
    }
  },

  async loadAdminDashboard() {
    if (!this.state.user || this.state.user.role !== 'admin') return;
    const res = await this.api('/api/admin/dashboard');
    this.state.adminData = res;
  },

  navigate(view, payload = null, force = false) {
    if (!force && this.state.currentView === 'wizard' && view !== 'wizard') {
      if (typeof this.promptLeaveWizard === 'function') {
        this.promptLeaveWizard(view, payload);
        return;
      }
      if (!confirm('İlan oluşturmadan çıkmak istediğinizden emin misiniz?')) {
        return;
      }
    }
    this.state.currentView = view;
    if (view === 'listing-detail' && payload) {
      this.openListingDetail(payload);
      return;
    }
    if (view === 'wizard') {
      this.initWizard(payload);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.renderAll();
  },

  renderAll() {
    this.renderHeader();
    const root = document.getElementById('appRoot');
    if (!root) return;

    switch (this.state.currentView) {
      case 'explore':
        root.innerHTML = this.renderExploreView();
        break;
      case 'listing-detail':
        root.innerHTML = this.renderListingDetailView();
        break;
      case 'favorites':
        root.innerHTML = this.renderFavoritesView();
        break;
      case 'trips':
        root.innerHTML = this.renderTripsView();
        break;
      case 'finance':
        root.innerHTML = this.renderFinanceView();
        break;
      case 'messages':
        root.innerHTML = this.renderMessagesView();
        break;
      case 'host':
        root.innerHTML = this.renderHostDashboardView();
        break;
      case 'wizard':
        root.innerHTML = this.renderListingWizardView();
        break;
      case 'profile':
        root.innerHTML = this.renderProfileView();
        break;
      case 'auth':
        root.innerHTML = this.renderAuthView();
        break;
      default:
        root.innerHTML = this.renderExploreView();
    }
  },

  renderHeader() {
    const navEl = document.getElementById('mainNavLinks');
    const userEl = document.getElementById('headerUserArea');
    if (!navEl || !userEl) return;
    const u = this.state.user;
    const cv = this.state.currentView;

    const unreadMsgCount = (this.state.threads || []).reduce((acc, t) => acc + (t.unreadCount || 0), 0);
    const validFavs = (this.state.favorites || []).filter(f => f && f.id);
    const favCount = validFavs.length;
    this.state.favoriteIds = validFavs.map(f => f.id);

    // Giriş yapmayan kullanıcıda navbarda yalnızca "Keşfet & Ara" sekmesi yer alır
    const tabs = [{ id: 'explore', label: '🔍 Keşfet & Ara' }];

    if (u) {
      tabs.push(
        { id: 'favorites', label: '❤️ Favorilerim', badge: favCount || null },
        { id: 'trips', label: '🧳 Rezervasyonlarım', badge: this.state.reservations.length || null },
        { id: 'finance', label: '💳 Ödeme & Faturalar' },
        { id: 'messages', label: '💬 Mesajlar', badge: unreadMsgCount || null }
      );

      if (u.role === 'host') {
        tabs.push({ id: 'host', label: '🏠 İlan Yönetimi' });
      }
    }

    navEl.innerHTML = tabs.map(t => `
      <button class="nav-tab ${cv === t.id || (t.id === 'host' && cv === 'wizard') ? 'active' : ''}" onclick="app.navigate('${t.id}')">
        <span>${t.label}</span>
        ${t.badge ? `<span class="nav-badge">${t.badge}</span>` : ''}
      </button>
    `).join('');

    if (u) {
      const roleLabels = { guest: 'Misafir', host: 'Ev Sahibi' };
      userEl.innerHTML = `
        <div class="user-chip" onclick="app.navigate('profile')" title="Profil ve Hesap Ayarlarım">
          <img src="${this.escapeHtml(u.avatar)}" alt="${this.escapeHtml(u.name)}" />
          <div style="text-align:left;line-height:1.2;">
            <div style="font-size:0.82rem;font-weight:700;color:var(--slate-900);">${this.escapeHtml(u.name.split(' ')[0])}</div>
            <span class="role-badge ${u.role}">${roleLabels[u.role] || u.role}</span>
          </div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="app.logout()">🚪 Çıkış Yap</button>
      `;
    } else {
      userEl.innerHTML = `
        <button class="btn btn-primary btn-sm" onclick="app.openAuthPortal('guest')">🔐 Giriş / Kayıt Ol</button>
      `;
    }
  },

  closeModal() {
    const modal = document.getElementById('modalContainer');
    if (modal) modal.innerHTML = '';
  }
};

window.addEventListener('DOMContentLoaded', () => {
  if (!window.IS_ADMIN_PORTAL) {
    app.init();
  }
});
