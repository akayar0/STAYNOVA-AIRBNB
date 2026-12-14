const AMENITY_META = {
  wifi: { label: 'Fiber Wi-Fi', icon: '📶' },
  pool: { label: 'Özel / Isıtmalı Havuz', icon: '🏊' },
  ac: { label: 'İklimlendirme / Klima', icon: '❄️' },
  parking: { label: 'Ücretsiz Otopark', icon: '🚗' },
  kitchen: { label: 'Donanımlı Mutfak', icon: '🍳' },
  sea_view: { label: 'Panoramik Manzara', icon: '🌊' },
  jacuzzi: { label: 'Jakuzi & Spa', icon: '🛁' },
  breakfast: { label: 'Kahvaltı Dahil', icon: '🥐' },
  reception_24h: { label: '7/24 Resepsiyon', icon: '🛎️' },
  workspace: { label: 'Çalışma Alanı', icon: '💻' },
  fireplace: { label: 'Şömine', icon: '🔥' },
  washer: { label: 'Çamaşır Makinesi', icon: '🧺' },
  pet_friendly: { label: 'Evcil Hayvan Uygun', icon: '🐾' },
  gym: { label: 'Fitness & Yoga Alanı', icon: '🏋️' }
};

const PROPERTY_TYPE_META = {
  all: { label: 'Tüm Konaklamalar', icon: '✨' },
  villa: { label: 'Müstakil Villa', icon: '🏡' },
  otel_odasi: { label: 'Butik Otel Odası', icon: '🏨' },
  daire: { label: 'Rezidans & Daire', icon: '🏢' },
  bungalov: { label: 'Doğa & Bungalov', icon: '🌲' },
  paylasimli_oda: { label: 'Paylaşımlı Oda', icon: '🛏️' }
};

const POLICY_META = {
  esnek: { label: 'Esnek İptal (%100 Tam İade)', desc: 'Giriş tarihine kadar yapılan iptallerde %100 kesintisiz ücret iadesi ve otomatik takvim serbest bırakma.' },
  orta: { label: 'Orta Esneklik (%75 İade)', desc: 'İptal durumunda toplam tutarın %75\'i iade edilir, takvim anında serbest bırakılır.' },
  kati: { label: 'Katı Politika (%50 İade)', desc: 'İptal durumunda toplam tutarın %50\'si iade edilir, takvim anında serbest bırakılır.' }
};

const app = {
  state: {
    token: localStorage.getItem('staynova_jwt') || null,
    user: null,
    jwtInfo: null,
    currentView: 'explore', // 'explore' | 'listing-detail' | 'favorites' | 'trips' | 'finance' | 'messages' | 'host' | 'wizard' | 'profile' | 'admin' | 'auth'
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
    // Arama & Filtreleme Durumu (Modül 3)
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
    // İlan Detay Rezervasyon & Hesaplama Durumu
    bookingDraft: {
      checkIn: '2026-11-16',
      checkOut: '2026-11-19',
      adults: 2,
      children: 0,
      guestNote: '',
      calcResult: null
    },
    // İlan Oluşturma / Düzenleme Sihirbazı Durumu (Modül 2)
    wizardStep: 1,
    wizardData: null,
    // e-Okul Tarzı Ayrı Giriş / Kayıt Portal Sekme Durumu
    authPortal: {
      guestMode: 'login', // 'login' | 'register'
      hostMode: 'login',  // 'login' | 'register'
      focusRole: null     // 'guest' | 'host'
    }
  },

  async init() {
    if (this.state.token) {
      await this.fetchMe();
      // Ana sitede admin oturumu açık kalmışsa ana sitede gizli tutmak için temizle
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

  openAuthPortal(role = null, mode = 'login') {
    if (role === 'guest') {
      this.state.authPortal.guestMode = mode;
      this.state.authPortal.focusRole = 'guest';
    } else if (role === 'host') {
      this.state.authPortal.hostMode = mode;
      this.state.authPortal.focusRole = 'host';
    }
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

  async quickDemoLogin(role, silent = false) {
    try {
      const res = await this.api('/api/auth/demo-login', {
        method: 'POST',
        body: JSON.stringify({ role })
      });
      this.state.token = res.token;
      this.state.user = res.user;
      this.state.jwtInfo = res.jwtInfo;
      localStorage.setItem('staynova_jwt', res.token);

      await this.refreshAllData();
      if (!silent) {
        this.toast(res.message, 'success');
        if (role === 'admin') this.state.currentView = 'admin';
        else if (role === 'host') this.state.currentView = 'host';
        else if (this.state.currentView === 'admin' || this.state.currentView === 'host') {
          this.state.currentView = 'explore';
        }
      }
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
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

  navigate(view, payload = null) {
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
    this.renderTopBar();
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
      case 'admin':
        root.innerHTML = this.renderAdminView();
        break;
      case 'auth':
        root.innerHTML = this.renderAuthView();
        break;
      default:
        root.innerHTML = this.renderExploreView();
    }
  },

  renderTopBar() {
    // Üst test çubuğu kaldırıldı
  },

  renderHeader() {
    const navEl = document.getElementById('mainNavLinks');
    const userEl = document.getElementById('headerUserArea');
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
        tabs.push({ id: 'host', label: '🏠 Ev Sahibi & İlan Yönetimi' });
      }
    }

    navEl.innerHTML = tabs.map(t => `
      <button class="nav-tab ${cv === t.id || (t.id === 'host' && cv === 'wizard') ? 'active' : ''}" onclick="app.navigate('${t.id}')">
        <span>${t.label}</span>
        ${t.badge ? `<span class="nav-badge">${t.badge}</span>` : ''}
      </button>
    `).join('');

    if (u) {
      const roleLabels = { guest: 'Misafir Hesabı', host: 'Ev Sahibi / İşletme' };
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
        <button class="btn btn-primary btn-sm" onclick="app.openAuthPortal('guest', 'login')">👤 Misafir Giriş / Kayıt</button>
        <button class="btn btn-dark btn-sm" onclick="app.openAuthPortal('host', 'login')">🏠 Ev Sahibi Giriş / Kayıt</button>
      `;
    }
  },

  // ===========================================================================
  // MODÜL 3: ARAMA VE FİLTRELEME MODÜLÜ + MODÜL 8 FAVORİ KARTLARI
  // ===========================================================================
  renderExploreView() {
    const f = this.state.filters;
    const popularCities = ['Tümü', 'Antalya', 'İstanbul', 'Muğla', 'Nevşehir', 'Sakarya', 'İzmir', 'Rize'];

    return `
      <!-- Arama Motoru Hero (Modül 3) -->
      <section class="search-hero">
        <div class="search-hero-header">
          <div>
            <h1>Türkiye'nin Seçkin Otel, Villa ve Airbnb Konaklamaları</h1>
            <p>Çift rezervasyon korumalı gerçek zamanlı müsaitlik takvimi, dinamik sezon fiyatlandırması ve güvenli ödeme altyapısı.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${popularCities.map(city => {
              const val = city === 'Tümü' ? '' : city;
              const isAct = f.location.toLowerCase() === val.toLowerCase();
              return `<button class="role-switch-btn ${isAct ? 'active' : ''}" style="background:${isAct ? 'var(--brand)' : 'rgba(255,255,255,0.12)'};color:#fff;padding:6px 13px;" onclick="app.QuickCityFilter('${val}')">📍 ${city}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="search-bar-grid">
          <div class="search-field">
            <label>📍 Konum / Bölge / İlan Ara</label>
            <input type="text" id="filterLocationInput" placeholder="Şehir, ilçe (Kaş, Bodrum, Göreme, Galata...)" value="${this.escapeHtml(f.location)}" oninput="app.state.filters.location = this.value" onkeydown="if(event.key==='Enter') app.applyFilters()" />
          </div>
          <div class="search-field">
            <label>📅 Giriş Tarihi (Check-In)</label>
            <input type="date" value="${f.checkIn}" onchange="app.state.filters.checkIn = this.value; app.applyFilters()" />
          </div>
          <div class="search-field">
            <label>📅 Çıkış Tarihi (Check-Out)</label>
            <input type="date" value="${f.checkOut}" onchange="app.state.filters.checkOut = this.value; app.applyFilters()" />
          </div>
          <div class="search-field">
            <label>👥 Misafir Kapasitesi</label>
            <div style="display:flex;gap:8px;align-items:center;">
              <select onchange="app.state.filters.adults = Number(this.value); app.applyFilters()">
                ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${Number(f.adults) === n ? 'selected' : ''}>${n} Yetişkin</option>`).join('')}
              </select>
              <select onchange="app.state.filters.children = Number(this.value); app.applyFilters()">
                ${[0,1,2,3].map(n => `<option value="${n}" ${Number(f.children) === n ? 'selected' : ''}>${n} Çocuk</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:flex;gap:8px;padding:0 6px;">
            <button class="btn btn-primary" onclick="app.applyFilters()">🔍 Filtrele</button>
            <button class="btn btn-outline btn-sm" onclick="app.resetFilters()" title="Filtreleri Sıfırla">↺</button>
          </div>
        </div>
      </section>

      <!-- Kategori, Fiyat Slider ve Olanak Filtreleri Araç Çubuğu -->
      <section class="filters-toolbar">
        <div class="filters-top-row">
          <div class="category-pills">
            ${Object.entries(PROPERTY_TYPE_META).map(([key, meta]) => `
              <button class="cat-pill ${f.propertyType === key ? 'active' : ''}" onclick="app.setPropertyTypeFilter('${key}')">
                <span>${meta.icon}</span>
                <span>${meta.label}</span>
              </button>
            `).join('')}
          </div>

          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
            <div class="price-range-control">
              <span>💰 Maks. Gecelik: <strong style="color:var(--brand);">${this.formatPrice(f.maxPrice)}</strong></span>
              <input type="range" min="1000" max="15000" step="250" value="${f.maxPrice}" oninput="app.updateMaxPriceSlider(this.value)" />
            </div>

            <select class="form-control" style="padding:7px 12px;font-size:0.82rem;font-weight:700;width:auto;" onchange="app.state.filters.sortBy = this.value; app.applyFilters()">
              <option value="featured" ${f.sortBy === 'featured' ? 'selected' : ''}>Sıralama: Öne Çıkanlar</option>
              <option value="price_asc" ${f.sortBy === 'price_asc' ? 'selected' : ''}>Fiyat: Düşükten Yükseğe</option>
              <option value="price_desc" ${f.sortBy === 'price_desc' ? 'selected' : ''}>Fiyat: Yüksekten Düşüğe</option>
              <option value="rating_desc" ${f.sortBy === 'rating_desc' ? 'selected' : ''}>Puan: En Yüksek Puanlılar</option>
            </select>

            <button class="btn btn-outline btn-sm" onclick="app.toggleMapView()">
              ${f.showMap ? '🗺️ Haritayı Gizle' : '🗺️ Coğrafi Harita Görünümü'}
            </button>
          </div>
        </div>

        <div class="amenities-filter-row">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.78rem;font-weight:700;color:var(--slate-500);">Fiziksel Olanaklar:</span>
            ${Object.entries(AMENITY_META).slice(0, 10).map(([key, meta]) => {
              const selected = f.amenities.includes(key);
              return `
                <span class="amenity-chip-check ${selected ? 'selected' : ''}" onclick="app.toggleAmenityFilter('${key}')">
                  ${meta.icon} ${meta.label}
                </span>
              `;
            }).join('')}
          </div>
          <div style="font-size:0.82rem;font-weight:700;color:var(--slate-600);">
            Toplam <strong>${this.state.listings.length}</strong> müsait konaklama bulundu
          </div>
        </div>
      </section>

      ${f.showMap ? this.renderGeographicMapSection() : ''}

      <!-- İlan Kartları Grid -->
      ${this.state.listings.length === 0 ? `
        <div class="panel-card" style="text-align:center;padding:48px 24px;">
          <div style="font-size:2.6rem;margin-bottom:10px;">🔍</div>
          <h3>Seçtiğiniz kriterlere ve tarihlere uygun müsait ilan bulunamadı</h3>
          <p style="color:var(--slate-500);margin:8px 0 18px;">Tarih aralığını değiştirebilir veya filtreleri sıfırlayarak tüm mülkleri görüntüleyebilirsiniz.</p>
          <button class="btn btn-primary" onclick="app.resetFilters()">Tüm Filtreleri Temizle</button>
        </div>
      ` : `
        <div class="listings-grid">
          ${this.state.listings.map(l => this.renderListingCard(l)).join('')}
        </div>
      `}
    `;
  },

  renderGeographicMapSection() {
    return `
      <div class="panel-card" style="margin-bottom:24px;background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div>
            <h3 style="font-size:1.05rem;">🗺️ Türkiye Coğrafi Konum & Koordinat Haritası</h3>
            <p style="font-size:0.8rem;color:#94a3b8;">İlanların bulunduğu şehir, ilçe, enlem/boylam koordinatları ve gecelik taban fiyatları</p>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;">
          ${this.state.listings.map(l => `
            <div onclick="app.navigate('listing-detail', ${l.id})" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:12px;cursor:pointer;display:flex;gap:10px;align-items:center;">
              <img src="${this.escapeHtml(l.coverPhoto)}" style="width:56px;height:56px;border-radius:10px;object-fit:cover;" />
              <div style="overflow:hidden;">
                <div style="font-size:0.74rem;color:#fda4af;font-weight:700;">📍 ${this.escapeHtml(l.district)}, ${this.escapeHtml(l.city)} (${l.lat.toFixed(2)}°N, ${l.lng.toFixed(2)}°E)</div>
                <div style="font-size:0.85rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${this.escapeHtml(l.title)}</div>
                <div style="font-size:0.8rem;color:#6ee7b7;font-weight:700;">${this.formatPrice(l.basePrice)} / gece</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderListingCard(l) {
    const isFav = this.state.favoriteIds.includes(l.id);
    const typeMeta = PROPERTY_TYPE_META[l.propertyType] || { icon: '🏨', label: l.categoryLabel };

    return `
      <article class="listing-card">
        <div class="listing-media" onclick="app.navigate('listing-detail', ${l.id})">
          <img src="${this.escapeHtml(l.coverPhoto)}" alt="${this.escapeHtml(l.title)}" loading="lazy" />
          <span class="card-type-badge">${typeMeta.icon} ${this.escapeHtml(l.categoryLabel)}</span>
          <button class="fav-heart-btn ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); app.toggleFavorite(${l.id})" title="${isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}">
            ${isFav ? '❤️' : '🤍'}
          </button>
        </div>

        <div class="listing-body">
          <div class="listing-loc-rating">
            <span>📍 ${this.escapeHtml(l.district)}, ${this.escapeHtml(l.city)}</span>
            <span class="rating-pill">★ ${l.rating > 0 ? l.rating.toFixed(1) : 'Yeni'} <span style="color:var(--slate-400);font-weight:500;">(${l.reviewCount})</span></span>
          </div>

          <h3 class="listing-title" onclick="app.navigate('listing-detail', ${l.id})">${this.escapeHtml(l.title)}</h3>

          <div class="listing-specs">
            👥 Maks. ${l.maxAdults} Yetişkin + ${l.maxChildren} Çocuk • 🛏️ ${l.bedrooms} Oda / ${l.beds} Yatak • 🚿 ${l.bathrooms} Banyo
          </div>

          <div class="listing-amenities-preview">
            ${(l.amenities || []).slice(0, 4).map(aKey => {
              const m = AMENITY_META[aKey] || { icon: '✓', label: aKey };
              return `<span class="mini-tag">${m.icon} ${m.label}</span>`;
            }).join('')}
            ${(l.amenities || []).length > 4 ? `<span class="mini-tag">+${l.amenities.length - 4} olanak</span>` : ''}
          </div>

          <div class="listing-footer">
            <div class="price-block">
              <strong>${this.formatPrice(l.basePrice)}</strong>
              <span>/ gece</span>
            </div>
            <button class="btn btn-primary btn-sm" onclick="app.navigate('listing-detail', ${l.id})">İncele & Rezerve Et →</button>
          </div>
        </div>
      </article>
    `;
  },

  async QuickCityFilter(city) {
    this.state.filters.location = city;
    await this.applyFilters();
  },

  async setPropertyTypeFilter(type) {
    this.state.filters.propertyType = type;
    await this.applyFilters();
  },

  async toggleAmenityFilter(key) {
    const arr = this.state.filters.amenities;
    const idx = arr.indexOf(key);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(key);
    await this.applyFilters();
  },

  async updateMaxPriceSlider(val) {
    this.state.filters.maxPrice = Number(val);
    await this.applyFilters();
  },

  toggleMapView() {
    this.state.filters.showMap = !this.state.filters.showMap;
    this.renderAll();
  },

  async applyFilters() {
    await this.loadListings();
    this.renderAll();
  },

  async resetFilters() {
    this.state.filters = {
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
    };
    await this.loadListings();
    this.renderAll();
  },

  // ===========================================================================
  // MODÜL 8: FAVORİLER MODÜLÜ
  // ===========================================================================
  async toggleFavorite(listingId) {
    if (!this.state.user) {
      this.toast('Favorilere eklemek için lütfen giriş yapınız.', 'error');
      this.navigate('auth');
      return;
    }
    try {
      const res = await this.api('/api/favorites/toggle', {
        method: 'POST',
        body: JSON.stringify({ listingId })
      });
      this.toast(res.message, 'success');
      await this.loadFavorites();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  renderFavoritesView() {
    const favs = this.state.favorites || [];
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">❤️ Favorilerim / İstek Listem</h1>
          <p style="color:var(--slate-500);">Kaydettiğiniz otel odaları, villalar ve Airbnb mülklerini tek ekranda karşılaştırın ve hızlıca rezerve edin.</p>
        </div>
        <button class="btn btn-outline" onclick="app.navigate('explore')">← Keşfetmeye Dön</button>
      </div>

      ${favs.length === 0 ? `
        <div class="panel-card" style="text-align:center;padding:56px 20px;">
          <div style="font-size:3rem;margin-bottom:10px;">🤍</div>
          <h3>Henüz favori listenize eklenmiş bir ilan bulunmuyor</h3>
          <p style="color:var(--slate-500);margin:8px 0 18px;">İlan kartlarındaki kalp ikonuna tıklayarak beğendiğiniz mülkleri buraya kaydedebilirsiniz.</p>
          <button class="btn btn-primary" onclick="app.navigate('explore')">İlanları Keşfet</button>
        </div>
      ` : `
        <div class="listings-grid">
          ${favs.map(l => this.renderListingCard(l)).join('')}
        </div>
      `}
    `;
  },

  // ===========================================================================
  // İLAN DETAY SAYFASI + MODÜL 4 (ÇİFT REZERVASYON ÖNLEME) + MODÜL 5 + MODÜL 6
  // ===========================================================================
  async openListingDetail(listingId) {
    try {
      const res = await this.api(`/api/listings/${listingId}`);
      this.state.selectedListing = res.listing;
      this.state.currentView = 'listing-detail';

      // Varsayılan müsait bir tarih aralığı seç
      if (this.state.filters.checkIn && this.state.filters.checkOut) {
        this.state.bookingDraft.checkIn = this.state.filters.checkIn;
        this.state.bookingDraft.checkOut = this.state.filters.checkOut;
      } else {
        this.state.bookingDraft.checkIn = '2026-11-14';
        this.state.bookingDraft.checkOut = '2026-11-17';
      }
      this.state.bookingDraft.adults = Math.min(this.state.selectedListing.maxAdults, 2);
      this.state.bookingDraft.children = 0;

      await this.recalculateBookingDraft();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async recalculateBookingDraft() {
    const l = this.state.selectedListing;
    if (!l) return;
    const d = this.state.bookingDraft;
    try {
      const calc = await this.api('/api/reservations/calculate', {
        method: 'POST',
        body: JSON.stringify({
          listingId: l.id,
          checkIn: d.checkIn,
          checkOut: d.checkOut,
          adults: d.adults,
          children: d.children
        })
      });
      this.state.bookingDraft.calcResult = calc;
    } catch (err) {
      this.state.bookingDraft.calcResult = err.data || { valid: false, error: err.message };
    }
  },

  renderListingDetailView() {
    const l = this.state.selectedListing;
    if (!l) return `<div class="panel-card">İlan yükleniyor...</div>`;

    const isFav = this.state.favoriteIds.includes(l.id);
    const photos = l.photos && l.photos.length > 0 ? l.photos : [{ url: l.coverPhoto, caption: l.title }];
    const sidePhotos = photos.slice(1, 3);
    const d = this.state.bookingDraft;
    const calc = d.calcResult;
    const policy = POLICY_META[l.cancellationPolicy] || POLICY_META.esnek;

    // Kasım 2026 Takvim Günleri (Çift Rezervasyon & Müsaitlik Gösterimi)
    const novDays = [];
    for (let day = 1; day <= 30; day++) {
      const dateStr = `2026-11-${String(day).padStart(2, '0')}`;
      const isBooked = l.bookedDates.includes(dateStr);
      const isBlocked = l.blockedDates.includes(dateStr);
      const isSelected = dateStr >= d.checkIn && dateStr < d.checkOut;
      novDays.push({ day, dateStr, isBooked, isBlocked, isSelected });
    }

    return `
      <div style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <button class="btn btn-outline btn-sm" onclick="app.navigate('explore')">← Tüm İlanlara Dön</button>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="app.toggleFavorite(${l.id})">
            ${isFav ? '❤️ Favorilerimde Kayıtlı' : '🤍 Favorilere Kaydet'}
          </button>
          ${this.state.user && (this.state.user.id === l.hostId || this.state.user.role === 'admin') ? `
            <button class="btn btn-dark btn-sm" onclick="app.navigate('wizard', ${l.id})">✏️ İlanı Düzenle</button>
          ` : ''}
        </div>
      </div>

      <div style="margin-bottom:18px;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
          <span class="status-pill active">${this.escapeHtml(l.categoryLabel)}</span>
          <span style="color:var(--slate-500);font-size:0.86rem;">📍 ${this.escapeHtml(l.address)}</span>
        </div>
        <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.02em;">${this.escapeHtml(l.title)}</h1>
      </div>

      <!-- Fotoğraf Galerisi -->
      <div class="gallery-grid">
        <div class="gallery-main">
          <img src="${this.escapeHtml(photos[0].url)}" alt="${this.escapeHtml(photos[0].caption || l.title)}" />
        </div>
        <div class="gallery-side">
          ${sidePhotos.map(p => `<img src="${this.escapeHtml(p.url)}" alt="${this.escapeHtml(p.caption || l.title)}" />`).join('')}
          ${sidePhotos.length === 0 ? `<img src="${this.escapeHtml(photos[0].url)}" alt="" />` : ''}
        </div>
      </div>

      <div class="detail-layout">
        <!-- Sol Detay Sütunu -->
        <div>
          <div class="panel-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--slate-200);">
              <div>
                <h2 style="font-size:1.2rem;font-weight:800;">Ev Sahibi / İşletme: ${this.escapeHtml(l.host ? l.host.name : 'StayNova Host')}</h2>
                <p style="color:var(--slate-600);font-size:0.88rem;margin-top:4px;">
                  Maksimum ${l.maxAdults} Yetişkin + ${l.maxChildren} Çocuk • ${l.bedrooms} Yatak Odası • ${l.beds} Yatak • ${l.bathrooms} Banyo
                </p>
              </div>
              ${l.host ? `
                <div style="display:flex;align-items:center;gap:10px;">
                  <img src="${this.escapeHtml(l.host.avatar)}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;" />
                  <button class="btn btn-outline btn-sm" onclick="app.openAskHostModal(${l.id}, ${l.host.id}, '${this.escapeHtml(l.host.name)}')">💬 Ev Sahibine Soru Sor</button>
                </div>
              ` : ''}
            </div>

            <div style="padding:18px 0;border-bottom:1px solid var(--slate-200);">
              <h3 style="font-size:1rem;margin-bottom:8px;">Mülk Açıklaması</h3>
              <p style="color:var(--slate-700);white-space:pre-line;">${this.escapeHtml(l.description)}</p>
            </div>

            <!-- İptal Politikası ve Kurallar -->
            <div style="padding:18px 0;border-bottom:1px solid var(--slate-200);">
              <h3 style="font-size:1rem;margin-bottom:6px;">🛡️ İptal ve İade Politikası: ${policy.label}</h3>
              <p style="color:var(--slate-600);font-size:0.86rem;">${policy.desc}</p>
            </div>

            <!-- Olanaklar -->
            <div style="padding:18px 0;">
              <h3 style="font-size:1rem;margin-bottom:12px;">✨ Sunulan Fiziksel Olanaklar ve Hizmetler</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;">
                ${(l.amenities || []).map(aKey => {
                  const m = AMENITY_META[aKey] || { icon: '✓', label: aKey };
                  return `<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--slate-50);border-radius:10px;font-size:0.86rem;font-weight:600;"><span>${m.icon}</span><span>${m.label}</span></div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Müsaitlik & Çift Rezervasyon Önleme Takvimi + Dönemsel Fiyat Çarpanları -->
          <div class="panel-card">
            <h3 style="font-size:1.1rem;margin-bottom:6px;">📅 Müsaitlik Takvimi ve Dönemsel Fiyat Çarpanları (Kasım 2026)</h3>
            <p style="font-size:0.83rem;color:var(--slate-500);margin-bottom:12px;">
              Takvimdeki bir güne tıklayarak giriş/çıkış tarihlerinizi seçebilirsiniz. Kırmızı günler başka misafirler tarafından rezerve edilmiş, sarı günler ise ev sahibi tarafından kapatılmıştır.
            </p>

            ${(l.seasonalMultipliers && l.seasonalMultipliers.length > 0) ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                ${l.seasonalMultipliers.map(s => `
                  <span class="status-pill pending">📈 ${this.escapeHtml(s.label)}: ${s.startDate} → ${s.endDate} (Çarpan: x${s.multiplier})</span>
                `).join('')}
              </div>
            ` : ''}

            <div class="calendar-box">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
                <span>🟢 Beyaz: Müsait (${this.formatPrice(l.basePrice)})</span>
                <span style="color:var(--brand);">🔴 Mercan: Seçili Tarihleriniz</span>
                <span style="color:var(--rose-600);">🚫 Üstü Çizili: Rezerve Edilmiş (Dolu)</span>
                <span style="color:var(--amber-600);">🔒 Sarı: Ev Sahibi Kapalı Gün</span>
              </div>
              <div class="calendar-grid">
                ${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(dn => `<div class="cal-day-header">${dn}</div>`).join('')}
                ${novDays.map(item => `
                  <div class="cal-day ${item.isBooked ? 'booked' : ''} ${item.isBlocked ? 'blocked' : ''} ${item.isSelected ? 'selected' : ''}"
                       onclick="app.selectCalendarDay('${item.dateStr}', ${item.isBooked || item.isBlocked})"
                       title="${item.dateStr}">
                    <div>${item.day}</div>
                    <div style="font-size:0.64rem;opacity:0.85;">Kas</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Modül 6: Değerlendirme ve Yorumlar Bölümü -->
          <div class="panel-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
              <div>
                <h3 style="font-size:1.2rem;font-weight:800;">⭐ Misafir Değerlendirmeleri ve Ağırlıklı Puan Ortalaması</h3>
                <p style="font-size:0.83rem;color:var(--slate-500);">Yalnızca konaklaması tamamlanan onaylı misafirler tarafından puanlanmıştır.</p>
              </div>
              <div style="font-size:1.5rem;font-weight:800;color:var(--slate-900);">
                ★ ${l.rating > 0 ? l.rating.toFixed(2) : 'Yeni'} <span style="font-size:0.9rem;color:var(--slate-500);">(${l.reviewCount} yorum)</span>
              </div>
            </div>

            ${l.reviewCount > 0 ? `
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;background:var(--slate-50);padding:16px;border-radius:12px;margin-bottom:20px;">
                <div>
                  <div style="font-size:0.78rem;font-weight:700;color:var(--slate-500);">✨ TEMİZLİK PUANI</div>
                  <div style="font-size:1.3rem;font-weight:800;">${l.ratingBreakdown.cleanliness} / 5.0</div>
                </div>
                <div>
                  <div style="font-size:0.78rem;font-weight:700;color:var(--slate-500);">📍 KONUM PUANI</div>
                  <div style="font-size:1.3rem;font-weight:800;">${l.ratingBreakdown.location} / 5.0</div>
                </div>
                <div>
                  <div style="font-size:0.78rem;font-weight:700;color:var(--slate-500);">💬 İLETİŞİM PUANI</div>
                  <div style="font-size:1.3rem;font-weight:800;">${l.ratingBreakdown.communication} / 5.0</div>
                </div>
              </div>
            ` : ''}

            <div style="display:flex;flex-direction:column;gap:14px;">
              ${(l.reviews || []).length === 0 ? `<p style="color:var(--slate-500);">Bu ilan için henüz yorum yapılmamış.</p>` : ''}
              ${(l.reviews || []).map(rv => `
                <div style="border:1px solid var(--slate-200);border-radius:14px;padding:16px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <img src="${this.escapeHtml(rv.guestAvatar)}" style="width:38px;height:38px;border-radius:50%;object-fit:cover;" />
                      <div>
                        <div style="font-weight:700;font-size:0.9rem;">${this.escapeHtml(rv.guestName)}</div>
                        <div style="font-size:0.74rem;color:var(--slate-500);">
                          Temizlik: ${rv.cleanlinessRating}★ • Konum: ${rv.locationRating}★ • İletişim: ${rv.communicationRating}★ (Ortalama: <strong>${rv.overallRating}★</strong>)
                        </div>
                      </div>
                    </div>
                    <button class="btn btn-outline btn-sm" onclick="app.reportReview(${rv.id})" title="Uygunsuz/Spam yorumu moderatöre bildir">🚩 Bildir</button>
                  </div>
                  <p style="font-size:0.9rem;color:var(--slate-800);">${this.escapeHtml(rv.comment)}</p>
                  ${rv.hostReply ? `
                    <div style="margin-top:10px;background:var(--slate-50);border-left:3px solid var(--brand);padding:10px 12px;border-radius:8px;font-size:0.83rem;">
                      <strong>Ev Sahibi Yanıtı:</strong> ${this.escapeHtml(rv.hostReply)}
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Sağ Sütun: Dinamik Fiyat Hesaplama & Rezervasyon Motoru (Modül 4 & 5) -->
        <div class="booking-sticky-card">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px;">
            <div>
              <span style="font-size:1.5rem;font-weight:800;">${this.formatPrice(l.basePrice)}</span>
              <span style="color:var(--slate-500);font-size:0.86rem;"> / gece taban fiyat</span>
            </div>
            <span class="rating-pill">★ ${l.rating > 0 ? l.rating.toFixed(1) : 'Yeni'}</span>
          </div>

          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:10px;">
            <div class="form-group" style="margin-bottom:8px;">
              <label>Giriş Tarihi</label>
              <input type="date" class="form-control" value="${d.checkIn}" onchange="app.updateBookingDraftField('checkIn', this.value)" />
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label>Çıkış Tarihi</label>
              <input type="date" class="form-control" value="${d.checkOut}" onchange="app.updateBookingDraftField('checkOut', this.value)" />
            </div>
          </div>

          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:10px;">
            <div class="form-group" style="margin-bottom:8px;">
              <label>Yetişkin (Maks ${l.maxAdults})</label>
              <input type="number" min="1" max="${l.maxAdults}" class="form-control" value="${d.adults}" onchange="app.updateBookingDraftField('adults', this.value)" />
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label>Çocuk (Maks ${l.maxChildren})</label>
              <input type="number" min="0" max="${l.maxChildren}" class="form-control" value="${d.children}" onchange="app.updateBookingDraftField('children', this.value)" />
            </div>
          </div>

          <div class="form-group">
            <label>Ev Sahibine Özel Notunuz (Opsiyonel)</label>
            <input type="text" class="form-control" placeholder="Örn: Akşam 18:00 giriş, bebek yatağı talebi..." value="${this.escapeHtml(d.guestNote)}" oninput="app.state.bookingDraft.guestNote = this.value" />
          </div>

          ${calc && !calc.valid ? `
            <div style="background:var(--rose-100);color:var(--rose-600);padding:12px;border-radius:10px;font-size:0.84rem;font-weight:700;margin:12px 0;">
              🚫 ${this.escapeHtml(calc.error)}
            </div>
          ` : ''}

          ${calc && calc.valid ? `
            <div class="price-breakdown-card">
              <div style="font-size:0.76rem;font-weight:700;color:var(--emerald-600);margin-bottom:6px;">
                ✅ Müsaitlik Doğrulandı (Çakışma Yok - ${calc.nights} Gece)
              </div>
              <div class="breakdown-row">
                <span>${calc.nights} Gece Konaklama Toplamı</span>
                <strong>${this.formatPrice(calc.accommodationTotal)}</strong>
              </div>
              ${calc.nightlyBreakdown.some(n => n.multiplier !== 1) ? `
                <div style="font-size:0.74rem;color:var(--amber-600);padding:2px 0 4px;">
                  * Dönemsel fiyat çarpanı uygulanan günler dahildir.
                </div>
              ` : ''}
              <div class="breakdown-row">
                <span>Temizlik Bedeli</span>
                <span>${this.formatPrice(calc.cleaningFee)}</span>
              </div>
              <div class="breakdown-row">
                <span>Platform Hizmet Bedeli (%12)</span>
                <span>${this.formatPrice(calc.serviceFee)}</span>
              </div>
              <div class="breakdown-row">
                <span>KDV & Konaklama Vergisi (%10)</span>
                <span>${this.formatPrice(calc.taxAmount)}</span>
              </div>
              <div class="breakdown-row total">
                <span>Genel Toplam</span>
                <span style="color:var(--brand);">${this.formatPrice(calc.totalPrice)}</span>
              </div>
            </div>

            <button class="btn btn-primary" style="width:100%;padding:13px;font-size:0.96rem;" onclick="app.openPaymentModal()">
              💳 Güvenli Ödeme ve Rezervasyonu Tamamla
            </button>
          ` : `
            <div style="text-align:center;padding:12px;color:var(--slate-500);font-size:0.92rem;font-weight:600;">Müsait Tarih Seçiniz</div>
          `}
        </div>
      </div>
    `;
  },

  async updateBookingDraftField(field, value) {
    this.state.bookingDraft[field] = field === 'adults' || field === 'children' ? Number(value) : value;
    await this.recalculateBookingDraft();
    this.renderAll();
  },

  async selectCalendarDay(dateStr, isUnavailable) {
    if (isUnavailable) {
      this.toast(`${dateStr} tarihi dolu veya kapalıdır (Çift Rezervasyon Önleme Motoru).`, 'error');
      return;
    }
    const d = this.state.bookingDraft;
    if (!d.checkIn || (d.checkIn && d.checkOut && dateStr <= d.checkIn)) {
      d.checkIn = dateStr;
      const next = new Date(`${dateStr}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 2);
      d.checkOut = next.toISOString().slice(0, 10);
    } else {
      d.checkOut = dateStr;
    }
    await this.recalculateBookingDraft();
    this.renderAll();
  },

  // ===========================================================================
  // MODÜL 5: ÖDEME SİMÜLASYONU MODALI (3D KART + TAKSİT + HATA SİMÜLASYONU)
  // ===========================================================================
  openPaymentModal() {
    if (!this.state.user) {
      this.toast('Rezervasyon yapmak için lütfen giriş yapınız.', 'error');
      this.navigate('auth');
      return;
    }
    const l = this.state.selectedListing;
    const d = this.state.bookingDraft;
    const calc = d.calcResult;
    if (!l || !calc || !calc.valid) return;

    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
            <h2 style="font-size:1.25rem;font-weight:800;">🔒 3D Secure Ödeme & Rezervasyon Onayı</h2>
            <button class="btn btn-outline btn-sm" onclick="app.closeModal()">✕ Kapat</button>
          </div>

          <div class="credit-card-visual">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="cc-chip"></div>
              <span style="font-weight:800;font-size:0.9rem;">STAYNOVA PAY • 256-BIT SSL</span>
            </div>
            <div class="cc-number" id="ccPreviewNumber">5406 4820 9912 4829</div>
            <div class="cc-bottom">
              <div>
                <div style="opacity:0.7;font-size:0.65rem;">KART SAHİBİ</div>
                <div id="ccPreviewHolder" style="font-weight:700;">${this.escapeHtml(this.state.user.name.toUpperCase())}</div>
              </div>
              <div>
                <div style="opacity:0.7;font-size:0.65rem;">SKT</div>
                <div id="ccPreviewExp" style="font-weight:700;">08/29</div>
              </div>
            </div>
          </div>

          <div class="price-breakdown-card" style="margin-bottom:16px;">
            <div class="breakdown-row">
              <span><strong>${this.escapeHtml(l.title)}</strong> (${d.checkIn} → ${d.checkOut}, ${calc.nights} gece)</span>
              <strong>${this.formatPrice(calc.totalPrice)}</strong>
            </div>
            <div style="font-size:0.76rem;color:var(--slate-500);">
              Konaklama: ${this.formatPrice(calc.accommodationTotal)} + Temizlik: ${this.formatPrice(calc.cleaningFee)} + Hizmet Bedeli: ${this.formatPrice(calc.serviceFee)} + Vergi: ${this.formatPrice(calc.taxAmount)}
            </div>
          </div>

          <form onsubmit="event.preventDefault(); app.submitReservationPayment(this)">
            <div class="form-grid">
              <div class="form-group">
                <label>Kart Üzerindeki İsim</label>
                <input type="text" name="cardHolder" class="form-control" required value="${this.escapeHtml(this.state.user.name.toUpperCase())}" oninput="document.getElementById('ccPreviewHolder').textContent = this.value || 'AD SOYAD'" />
              </div>
              <div class="form-group">
                <label>16 Haneli Kart Numarası</label>
                <input type="text" name="cardNumber" class="form-control" required maxlength="19" value="5406 4820 9912 4829" oninput="document.getElementById('ccPreviewNumber').textContent = this.value" />
              </div>
            </div>

            <div class="form-grid" style="grid-template-columns:1fr 1fr 1fr;">
              <div class="form-group">
                <label>Son Kullanma Tarihi</label>
                <input type="text" name="expiry" class="form-control" required value="08/29" oninput="document.getElementById('ccPreviewExp').textContent = this.value" />
              </div>
              <div class="form-group">
                <label>CVV Güvenlik Kodu</label>
                <input type="password" name="cvv" class="form-control" required maxlength="3" value="842" />
              </div>
              <div class="form-group">
                <label>Taksit Seçeneği</label>
                <select name="installments" class="form-control">
                  <option value="1">Tek Çekim (${this.formatPrice(calc.totalPrice)})</option>
                  <option value="3">3 Taksit (3 x ${this.formatPrice(calc.totalPrice / 3)})</option>
                  <option value="6">6 Taksit (6 x ${this.formatPrice(calc.totalPrice / 6)})</option>
                </select>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;background:var(--slate-50);padding:10px 14px;border-radius:10px;margin-bottom:16px;font-size:0.82rem;">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="checkbox" name="instantConfirm" checked />
                <span>Anında Rezervasyon Onayı (Ödeme sonrası durumu doğrudan <strong>Onaylandı</strong> yap)</span>
              </label>
              <label style="display:flex;align-items:center;gap:6px;color:var(--rose-600);cursor:pointer;">
                <input type="checkbox" name="simulateFailure" />
                <span>Test: Başarısız Ödeme Simüle Et</span>
              </label>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" class="btn btn-outline" onclick="app.closeModal()">Vazgeç</button>
              <button type="submit" class="btn btn-primary">✅ ${this.formatPrice(calc.totalPrice)} Öde ve Rezervasyonu Oluştur</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async submitReservationPayment(form) {
    const l = this.state.selectedListing;
    const d = this.state.bookingDraft;
    const formData = new FormData(form);

    try {
      const res = await this.api('/api/reservations', {
        method: 'POST',
        body: JSON.stringify({
          listingId: l.id,
          checkIn: d.checkIn,
          checkOut: d.checkOut,
          adults: d.adults,
          children: d.children,
          guestNote: d.guestNote,
          instantConfirm: formData.get('instantConfirm') === 'on',
          paymentDetails: {
            cardHolder: formData.get('cardHolder'),
            cardNumber: formData.get('cardNumber'),
            expiry: formData.get('expiry'),
            installments: Number(formData.get('installments') || 1),
            simulateFailure: formData.get('simulateFailure') === 'on'
          }
        })
      });

      this.closeModal();
      this.toast(res.message, 'success');
      await this.refreshAllData();
      this.navigate('trips');
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  closeModal() {
    const modal = document.getElementById('modalContainer');
    if (modal) modal.innerHTML = '';
  },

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

  async reportReview(reviewId) {
    try {
      const res = await this.api(`/api/reviews/${reviewId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Kullanıcı tarafından uygunsuz/spam içerik şüphesiyle bildirildi.' })
      });
      this.toast(res.message, 'success');
      if (this.state.user && this.state.user.role === 'admin') {
        await this.loadAdminDashboard();
      }
    } catch (err) {
      this.toast(err.message, 'error');
    }
  }
};

