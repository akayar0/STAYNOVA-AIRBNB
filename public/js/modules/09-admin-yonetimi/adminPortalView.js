// MODÜL 9: ADMİN YÖNETİMİ MODÜLÜ (Gizli Yönetim Portalı: Kullanıcı RBAC/Ban, İlan Moderasyonu, Rezervasyon Denetimi, Yorum Moderasyonu, Ciro/Büyüme Grafikleri)
const adminApp = {
  state: {
    token: localStorage.getItem('staynova_admin_jwt') || null,
    user: null,
    jwtInfo: null,
    adminData: null,
    activeSection: 'all' // 'all' | 'users' | 'listings' | 'reservations' | 'reviews'
  },

  ensureDomElements() {
    if (!document.getElementById('adminPortalDynamicStyles')) {
      const style = document.createElement('style');
      style.id = 'adminPortalDynamicStyles';
      style.textContent = `
        .admin-navbar-links {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          flex-wrap: nowrap;
          flex: 1;
          min-width: 0;
        }
        .admin-nav-tab {
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.06);
          color: #cbd5e1;
          font-weight: 500;
          font-size: 0.8rem;
          padding: 6px 11px;
          border-radius: 999px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          white-space: nowrap;
          transition: all 0.2s ease;
          font-family: inherit;
        }
        .admin-nav-tab:hover {
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.25);
        }
        .admin-nav-tab.active {
          background: linear-gradient(135deg, #ff385c 0%, #e11d48 100%);
          color: #ffffff;
          border-color: #ff385c;
          box-shadow: 0 4px 14px rgba(225, 29, 72, 0.4);
        }
        .admin-nav-badge {
          background: rgba(15, 23, 42, 0.45);
          color: #fff;
          font-size: 0.68rem;
          font-weight: 600;
          padding: 1px 6px;
          border-radius: 999px;
          line-height: 1.3;
        }
        .admin-nav-tab.active .admin-nav-badge {
          background: rgba(255, 255, 255, 0.24);
          color: #fff;
        }
        @media (max-width: 960px) {
          .admin-navbar-links {
            display: none;
            position: absolute;
            top: calc(100% + 10px);
            left: 0;
            right: 0;
            flex-direction: column;
            align-items: stretch;
            gap: 4px;
            padding: 10px;
            border-radius: 18px;
            background: rgba(15, 23, 42, 0.97);
            backdrop-filter: blur(22px) saturate(180%);
            -webkit-backdrop-filter: blur(22px) saturate(180%);
            border: 1px solid rgba(51, 65, 85, 0.92);
            box-shadow: 0 20px 44px -8px rgba(0, 0, 0, 0.65);
            z-index: 1250;
          }
          .admin-navbar-links.mobile-open {
            display: flex;
          }
          .admin-navbar-links .admin-nav-tab {
            width: 100%;
            justify-content: flex-start;
            padding: 11px 14px;
            font-size: 0.9rem;
            border-radius: 12px;
          }
          .admin-navbar-links .admin-nav-badge {
            margin-left: auto;
          }
        }
      `;
      document.head.appendChild(style);
    }

    if (!document.getElementById('adminNavLinks')) {
      const headerInner = document.querySelector('.main-header .header-inner');
      const headerRight = document.getElementById('adminHeaderUser');
      if (headerInner) {
        const nav = document.createElement('nav');
        nav.id = 'adminNavLinks';
        nav.className = 'admin-navbar-links';
        headerInner.insertBefore(nav, headerRight || null);
      }
    }

    if (!document.getElementById('modalContainer')) {
      const modalDiv = document.createElement('div');
      modalDiv.id = 'modalContainer';
      document.body.appendChild(modalDiv);
    }
  },

  mobileNavOpen: false,

  toggleMobileNav(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    this.mobileNavOpen = !this.mobileNavOpen;
    const navEl = document.getElementById('adminNavLinks');
    const btnEl = document.getElementById('adminMobileNavToggleBtn');
    if (navEl) navEl.classList.toggle('mobile-open', this.mobileNavOpen);
    if (btnEl) {
      btnEl.classList.toggle('open', this.mobileNavOpen);
      btnEl.setAttribute('aria-expanded', this.mobileNavOpen ? 'true' : 'false');
    }
  },

  closeMobileNav() {
    this.mobileNavOpen = false;
    const navEl = document.getElementById('adminNavLinks');
    const btnEl = document.getElementById('adminMobileNavToggleBtn');
    if (navEl) navEl.classList.remove('mobile-open');
    if (btnEl) {
      btnEl.classList.remove('open');
      btnEl.setAttribute('aria-expanded', 'false');
    }
  },

  setSection(sec, fromHistory = false) {
    this.closeMobileNav();
    this.state.activeSection = sec;
    if (!fromHistory && typeof window !== 'undefined' && window.history) {
      const targetHash = `#${sec}`;
      try {
        if (window.location.hash !== targetHash) {
          window.history.pushState({ section: sec }, '', targetHash);
        }
      } catch (_) {}
    }
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  async init() {
    if (typeof window !== 'undefined') {
      const h = String(window.location.hash || '').replace(/^#+/, '').trim();
      if (['all', 'users', 'listings', 'reservations', 'reviews', 'overview'].includes(h)) {
        this.state.activeSection = h;
      }
      if (!this._popstateBound) {
        this._popstateBound = true;
        window.addEventListener('popstate', (e) => {
          const sec = (e.state && e.state.section)
            ? e.state.section
            : (String(window.location.hash || '').replace(/^#+/, '').trim() || 'all');
          if (['all', 'users', 'listings', 'reservations', 'reviews', 'overview'].includes(sec)) {
            this.setSection(sec, true);
          }
        });
      }
      if (!this._syncEventsBound) {
        this._syncEventsBound = true;
        window.addEventListener('storage', (e) => {
          if (!e.key || e.key === 'staynova_local_db_v1' || e.key === 'staynova_sync_ping') {
            this.syncFromExternalChange();
          }
        });
        window.addEventListener('focus', () => {
          this.syncFromExternalChange();
        });
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            this.syncFromExternalChange();
          }
        });
      }
    }
    if (this.state.token) {
      app.state.token = this.state.token;
      try {
        const res = await app.api('/api/auth/me');
        if (res.user && res.user.role === 'admin') {
          this.state.user = res.user;
          this.state.jwtInfo = res.jwtInfo;
          await this.loadDashboard();
        } else {
          this.clearSession();
        }
      } catch (_) {
        this.clearSession();
      }
    }
    this.render();
  },

  clearSession() {
    this.state.token = null;
    this.state.user = null;
    this.state.jwtInfo = null;
    this.state.adminData = null;
    localStorage.removeItem('staynova_admin_jwt');
  },

  logout() {
    this.clearSession();
    app.toast('Yönetici oturumu kapatıldı.', 'info');
    this.render();
  },

  async handleAdminLogin(form) {
    const fd = new FormData(form);
    try {
      const res = await app.api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: fd.get('email'),
          password: fd.get('password'),
          expectedRole: 'admin'
        })
      });
      this.state.token = res.token;
      this.state.user = res.user;
      this.state.jwtInfo = res.jwtInfo;
      app.state.token = res.token;
      localStorage.setItem('staynova_admin_jwt', res.token);
      app.toast('Yönetici (Admin) girişi başarılı.', 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
  },

  async loadDashboard() {
    const res = await app.api('/api/admin/dashboard');
    this.state.adminData = res;
  },

  async syncFromExternalChange() {
    if (!this.state.user || this.state.user.role !== 'admin') return;
    if (this._isSyncing) return;
    this._isSyncing = true;
    try {
      await this.loadDashboard();
      this.render();
    } catch (_) {
    } finally {
      this._isSyncing = false;
    }
  },

  listingRejectReasons: [
    'Fotoğraflar ilan kriterlerine uygun değil veya yetersiz kalitede.',
    'İlan başlığı veya açıklaması eksik / yanıltıcı bilgi içeriyor.',
    'Belirtilen gecelik fiyat piyasa ve platform standartlarıyla uyumsuz.',
    'Konum ve açık adres bilgileri doğrulanamadı.',
    'Mülk güvenlik, hijyen veya konaklama standartlarını karşılamıyor.',
    'Platform topluluk kurallarına ve hizmet şartlarına aykırı içerik tespit edildi.',
    'Sahte veya mükerrer (tekrarlanan) ilan şüphesi.'
  ],

  userSuspendReasons: [
    'Şüpheli giriş veya güvenlik ihlali nedeniyle hesabınız geçici olarak askıya alındı.',
    'Misafir / Ev sahibi şikayetleri doğrultusunda inceleme başlatıldı.',
    'Ödeme veya rezervasyon kurallarının ihlali tespit edildi.',
    'Topluluk kurallarına aykırı mesajlaşma veya davranış bildirimi.',
    'Kimlik veya iletişim bilgileri doğrulaması tamamlanmadı.',
    'Yanıltıcı profil veya ilan bilgisi paylaşımı tespit edildi.'
  ],

  formatRole(role) {
    const map = {
      guest: 'MİSAFİR',
      host: 'EV SAHİBİ',
      admin: 'YÖNETİCİ'
    };
    return map[role] || (role ? role.toUpperCase() : '');
  },

  formatUserStatus(status) {
    const map = {
      active: 'AKTİF',
      suspended: 'ASKIYA ALINDI',
      banned: 'ENGELLENDİ',
      frozen: 'DONDURULDU'
    };
    return map[status] || (status ? status.toUpperCase() : '');
  },

  formatListingStatus(status) {
    const map = {
      active: 'YAYINDA (AKTİF)',
      pending_approval: 'MODERASYON ONAYI',
      rejected: 'REDDEDİLDİ (YAYINDAN ÇIKARTILDI)',
      paused: 'PASİF'
    };
    return map[status] || (status ? status.toUpperCase() : '');
  },

  formatReservationStatus(status) {
    const map = {
      confirmed: '✓ ONAYLANDI',
      pending: '⏳ ONAY BEKLİYOR',
      completed: '✓ TAMAMLANDI',
      cancelled: '✕ İPTAL EDİLDİ',
      disputed: '⚠️ ANLAŞMAZLIK'
    };
    return map[status] || (status ? status.toUpperCase() : '');
  },

  render() {
    this.ensureDomElements();
    const headerRight = document.getElementById('adminHeaderUser');
    const navLinks = document.getElementById('adminNavLinks');
    const root = document.getElementById('adminRoot');
    if (!root) return;

    if (!this.state.user || this.state.user.role !== 'admin') {
      if (navLinks) navLinks.innerHTML = '';
      if (headerRight) {
        headerRight.innerHTML = `
          <div style="display:flex;align-items:center;gap:10px;">
            ${typeof app !== 'undefined' && app.renderThemeToggleHtml ? app.renderThemeToggleHtml() : ''}
            <span class="status-pill cancelled">🔒 Yetkili Girişi Bekleniyor</span>
          </div>
        `;
      }
      root.innerHTML = this.renderLoginScreen();
      return;
    }

    const d = this.state.adminData;
    const s = d ? d.stats : null;
    const sec = this.state.activeSection || 'all';

    if (navLinks) {
      const navItems = [
        { id: 'all', label: 'Tümü', badge: null },
        { id: 'users', label: 'Kullanıcı Yönetimi', badge: s ? s.totalUsers : null },
        { id: 'listings', label: 'İlan Moderasyonu', badge: d && d.listings ? d.listings.length : null },
        { id: 'reservations', label: 'Rezervasyon Denetimi', badge: d && d.reservations ? d.reservations.length : null },
        { id: 'reviews', label: 'Yorum & Şikayet', badge: s ? s.flaggedReviewsCount : null }
      ];
      navLinks.innerHTML = navItems.map(item => `
        <button type="button" class="admin-nav-tab ${sec === item.id ? 'active' : ''}" onclick="adminApp.setSection('${item.id}')">
          <span>${item.label}</span>
          ${item.badge !== null && item.badge !== undefined ? `<span class="admin-nav-badge">${item.badge}</span>` : ''}
        </button>
      `).join('');
      navLinks.classList.toggle('mobile-open', Boolean(this.mobileNavOpen));
    }

    if (headerRight) {
      const cleanName = String(this.state.user.name || '').replace(/\s*\(.*?\)\s*/g, '').trim() || this.state.user.name;
      const isOpen = Boolean(this.mobileNavOpen);
      headerRight.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;white-space:nowrap;flex-shrink:0;">
          ${typeof app !== 'undefined' && app.renderThemeToggleHtml ? app.renderThemeToggleHtml() : ''}
          <div style="text-align:right;line-height:1.2;">
            <div style="font-weight:600;font-size:0.84rem;color:#fff;">${app.escapeHtml(cleanName)}</div>
            <div style="font-size:0.7rem;color:#6ee7b7;">Baş Yönetici</div>
          </div>
          <button class="btn btn-danger btn-sm" style="white-space:nowrap;padding:6px 12px;" onclick="adminApp.logout()">Çıkış Yap</button>
          <button type="button"
                  id="adminMobileNavToggleBtn"
                  class="mobile-nav-toggle-btn ${isOpen ? 'open' : ''}"
                  style="background:rgba(30,41,59,0.92);border-color:rgba(71,85,105,0.9);color:#f1f5f9;"
                  onclick="adminApp.toggleMobileNav(event)"
                  aria-label="Yönetici Menüsünü Aç/Kapat"
                  aria-expanded="${isOpen ? 'true' : 'false'}"
                  title="Menü">
            <span class="hamburger-bar"></span>
            <span class="hamburger-bar"></span>
            <span class="hamburger-bar"></span>
          </button>
        </div>
      `;
    }

    root.innerHTML = this.renderDashboardScreen();
  },

  renderLoginScreen() {
    return `
      <div style="max-width:460px;margin:48px auto;">
        <div class="panel-card" style="padding:0;overflow:hidden;border:2px solid var(--slate-800);box-shadow:var(--shadow-lg);">
          <div style="background:linear-gradient(135deg,#090d16 0%,#1e293b 100%);color:#fff;padding:28px 26px;text-align:center;">
            <div style="width:58px;height:58px;border-radius:16px;background:rgba(225,29,72,0.2);border:1px solid rgba(225,29,72,0.45);color:#fda4af;display:flex;align-items:center;justify-content:center;font-size:1.75rem;margin:0 auto 12px;">🛡️</div>
            <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.1em;color:#fda4af;">GİZLİ YÖNETİM VE DENETİM KAPISI</div>
            <h1 style="font-size:1.35rem;font-weight:800;margin-top:4px;">StayNova Yönetici Girişi</h1>
            <p style="font-size:0.82rem;color:#94a3b8;margin-top:6px;">Bu adres yalnızca sistem yöneticisine özeldir. Misafir veya ev sahibi hesaplarıyla giriş yapılamaz.</p>
          </div>

          <div style="padding:26px;">
            <form onsubmit="event.preventDefault(); adminApp.handleAdminLogin(this)">
              <div class="form-group">
                <label>Yönetici E-Posta Adresi</label>
                <input type="email" name="email" class="form-control" required placeholder="admin@staynova.com" value="admin@staynova.com" />
              </div>
              <div class="form-group">
                <label>Yönetici Güvenlik Şifresi</label>
                <input type="password" name="password" class="form-control" required placeholder="••••••" value="123456" />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;padding:13px;font-size:0.95rem;">
                🔐 Yönetici Oturumu Aç
              </button>
            </form>

            <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--slate-200);font-size:0.78rem;color:var(--slate-500);text-align:center;">
              Varsayılan Yönetici Bilgileri: <code>admin@staynova.com</code> / Şifre: <code>123456</code>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  renderDashboardScreen() {
    const d = this.state.adminData;
    if (!d) return `<div class="panel-card">Yönetim verileri yükleniyor...</div>`;
    const s = d.stats;
    const maxRev = Math.max(...d.monthlyAnalytics.map(m => m.revenue), 1);
    const sec = this.state.activeSection || 'all';

    return `
      ${(sec === 'all' || sec === 'overview') ? `
        <div class="stats-grid">
          <div class="stat-card" style="cursor:pointer;" onclick="adminApp.setSection('listings')">
            <div class="stat-label">Aktif İlan / Onay Bekleyen</div>
            <div class="stat-value">${s.activeListingsCount} <span style="font-size:0.9rem;color:var(--amber-600);">(${s.pendingListingsCount} Bekleyen)</span></div>
            <div class="stat-sub">2. İlan Moderasyonuna Git →</div>
          </div>
          <div class="stat-card" style="cursor:pointer;" onclick="adminApp.setSection('reservations')">
            <div class="stat-label">Tamamlanan / Toplam Rezervasyon</div>
            <div class="stat-value">${s.completedReservationsCount} / ${s.totalReservationsCount}</div>
            <div class="stat-sub">3. Rezervasyon Denetimine Git →</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Toplam Platform Cirosu</div>
            <div class="stat-value">${app.formatPrice(s.totalRevenue)}</div>
            <div class="stat-sub">Net Komisyon: ${app.formatPrice(s.platformNetCommission)}</div>
          </div>
          <div class="stat-card" style="cursor:pointer;" onclick="adminApp.setSection('reviews')">
            <div class="stat-label">Kayıtlı Kullanıcı / Şikayetler</div>
            <div class="stat-value">${s.totalUsers} Kullanıcı</div>
            <div class="stat-sub" style="color:var(--rose-600);">${s.flaggedReviewsCount} Raporlanan Yorum →</div>
          </div>
        </div>

        <div class="panel-card">
          <h2 style="font-size:1.1rem;font-weight:800;margin-bottom:14px;">📊 Aylık Platform Cirosu ve Kullanıcı Büyüme Grafiği (2026)</h2>
          <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:14px;align-items:end;height:190px;padding:16px;background:var(--slate-50);border-radius:14px;">
            ${d.monthlyAnalytics.map(m => {
              const pct = Math.max(15, Math.round((m.revenue / maxRev) * 100));
              return `
                <div style="display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end;">
                  <div style="font-size:0.72rem;font-weight:800;color:var(--slate-700);margin-bottom:4px;">${app.formatPrice(m.revenue)}</div>
                  <div style="width:100%;max-width:54px;height:${pct}%;background:linear-gradient(180deg,var(--brand) 0%,#ff758f 100%);border-radius:8px 8px 0 0;"></div>
                  <div style="font-size:0.76rem;font-weight:700;margin-top:6px;">${m.month}</div>
                  <div style="font-size:0.68rem;color:var(--emerald-600);font-weight:700;">+${m.newUsers} yeni üye</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${(sec === 'all' || sec === 'users') ? `
        <div class="panel-card">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:12px;">👥 1. Kullanıcı Yönetimi (Rol Değişikliği, Askıya Alma ve Engelleme İşlemleri)</h2>
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID / Kullanıcı</th>
                  <th>E-Posta & Şehir</th>
                  <th>Mevcut Rol</th>
                  <th>Hesap Durumu</th>
                  <th>Rol Değiştir</th>
                  <th>Hesap Denetimi (Askıya Al / Engelle)</th>
                </tr>
              </thead>
              <tbody>
                ${d.users.map(u => `
                  <tr>
                    <td><strong>#${u.id} ${app.escapeHtml(u.name)}</strong></td>
                    <td>${app.escapeHtml(u.email)} (${app.escapeHtml(u.city)})</td>
                    <td><span class="role-badge ${u.role}">${this.formatRole(u.role)}</span></td>
                    <td>
                      <span class="status-pill ${u.status}">${this.formatUserStatus(u.status)}</span>
                      ${u.status === 'suspended' && u.statusReason ? `
                        <div style="font-size:0.72rem;color:#b45309;margin-top:4px;max-width:250px;line-height:1.35;">
                          ⚠️ <strong>Gerekçe:</strong> ${app.escapeHtml(u.statusReason)}
                        </div>
                      ` : ''}
                      ${u.status === 'banned' ? `
                        <div style="font-size:0.72rem;color:#be123c;margin-top:4px;max-width:250px;line-height:1.35;">
                          🚫 Giriş kapatıldı (Yeniden kayıt zorunlu)
                        </div>
                      ` : ''}
                    </td>
                    <td>
                      <select class="form-control" style="padding:5px 8px;font-size:0.78rem;" onchange="adminApp.updateUser(${u.id}, { role: this.value })">
                        <option value="guest" ${u.role === 'guest' ? 'selected' : ''}>Misafir</option>
                        <option value="host" ${u.role === 'host' ? 'selected' : ''}>Ev Sahibi</option>
                        <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Yönetici</option>
                      </select>
                    </td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button class="btn btn-outline btn-sm" onclick="adminApp.updateUser(${u.id}, { status: 'active', statusReason: '' })">✓ Aktif Et</button>
                        <button class="btn btn-outline btn-sm" onclick="adminApp.openSuspendUserModal(${u.id})">⏸️ Askıya Al</button>
                        <button class="btn btn-danger btn-sm" onclick="adminApp.updateUser(${u.id}, { status: 'banned', statusReason: 'Hesabınız sistem yöneticisi tarafından kalıcı olarak engellenmiştir. Sisteme erişmek için yeniden kayıt olmanız gerekmektedir.' })">🚫 Engelle</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      ${(sec === 'all' || sec === 'listings') ? `
        <div class="panel-card">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:12px;">🏠 2. İlan Moderasyonu (Onaylama, Reddetme ve Kurallara Aykırı İlanları Silme)</h2>
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID / İlan</th>
                  <th>Ev Sahibi</th>
                  <th>Konum & Fiyat</th>
                  <th>Moderasyon Durumu</th>
                  <th>Moderasyon İşlemleri</th>
                </tr>
              </thead>
              <tbody>
                ${d.listings.map(l => `
                  <tr>
                    <td>
                      <strong>#${l.id} ${app.escapeHtml(l.title)}</strong><br/>
                      ${l.moderationNote ? `
                        <span style="display:inline-block;margin-top:3px;font-size:0.74rem;color:${l.status === 'rejected' ? '#be123c' : 'var(--slate-500)'};font-weight:${l.status === 'rejected' ? '600' : '400'};">
                          ${l.status === 'rejected' ? '⚠️ Red / Kaldırma Gerekçesi: ' : ''}${app.escapeHtml(l.moderationNote)}
                        </span>
                      ` : ''}
                    </td>
                    <td>${app.escapeHtml(l.host ? l.host.name : '')}</td>
                    <td>${app.escapeHtml(l.district)}, ${app.escapeHtml(l.city)} • <strong>${app.formatPrice(l.basePrice)}</strong></td>
                    <td><span class="status-pill ${l.status}">${this.formatListingStatus(l.status)}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button class="btn btn-success btn-sm" onclick="adminApp.moderateListing(${l.id}, 'active', 'Yönetici tarafından incelendi ve yayına alındı.')">✓ Onayla (Yayına Al)</button>
                        <button class="btn btn-outline btn-sm" style="border-color:#fda4af;color:#be123c;" onclick="adminApp.openRejectListingModal(${l.id})">✕ Reddet / Yayından Çıkart</button>
                        <button class="btn btn-danger btn-sm" onclick="adminApp.deleteListing(${l.id})">🗑️ Sil</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      ${(sec === 'all' || sec === 'reservations') ? `
        <div class="panel-card">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:12px;">📅 3. Rezervasyon Denetimi ve Anlaşmazlık Müdahalesi</h2>
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kod</th>
                  <th>İlan</th>
                  <th>Misafir → Ev Sahibi</th>
                  <th>Tarihler</th>
                  <th>Tutar</th>
                  <th>Durum</th>
                  <th>Yönetici Müdahalesi</th>
                </tr>
              </thead>
              <tbody>
                ${d.reservations.map(r => `
                  <tr>
                    <td><strong>${app.escapeHtml(r.reservationCode)}</strong></td>
                    <td>${app.escapeHtml(r.listingTitle)}</td>
                    <td>${app.escapeHtml(r.guestName)} → ${app.escapeHtml(r.hostName)}</td>
                    <td>${r.checkIn} / ${r.checkOut}</td>
                    <td><strong>${app.formatPrice(r.totalPrice)}</strong></td>
                    <td><span class="status-pill ${r.status}">${this.formatReservationStatus(r.status)}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        ${r.status === 'completed' ? `
                          <span class="btn btn-success btn-sm" style="pointer-events:none;cursor:default;">✓ Tamamlandı</span>
                          <button class="btn btn-danger btn-sm" onclick="adminApp.updateReservation(${r.id}, 'cancelled', 'Yönetici anlaşmazlık müdahalesi ile %100 iadeli iptal edildi.')">⚖️ Tam İadeli İptal</button>
                        ` : r.status === 'confirmed' ? `
                          <span class="btn btn-outline btn-sm" style="background:var(--emerald-100);color:var(--emerald-600);border-color:#a7f3d0;pointer-events:none;font-weight:700;">✓ Onaylandı</span>
                          <button class="btn btn-outline btn-sm" onclick="adminApp.updateReservation(${r.id}, 'completed')">🏁 Tamamla</button>
                          <button class="btn btn-danger btn-sm" onclick="adminApp.updateReservation(${r.id}, 'cancelled', 'Yönetici anlaşmazlık müdahalesi ile %100 iadeli iptal edildi.')">⚖️ Tam İadeli İptal</button>
                        ` : r.status === 'cancelled' ? `
                          <span class="btn btn-outline btn-sm" style="background:var(--rose-100);color:var(--rose-600);border-color:#fecdd3;pointer-events:none;font-weight:700;">✕ İptal Edildi</span>
                          <button class="btn btn-outline btn-sm" onclick="adminApp.updateReservation(${r.id}, 'confirmed')">Tekrar Onayla</button>
                        ` : `
                          <button class="btn btn-outline btn-sm" onclick="adminApp.updateReservation(${r.id}, 'confirmed')">Onayla</button>
                          <button class="btn btn-outline btn-sm" onclick="adminApp.updateReservation(${r.id}, 'completed')">🏁 Tamamla</button>
                          <button class="btn btn-danger btn-sm" onclick="adminApp.updateReservation(${r.id}, 'cancelled', 'Yönetici anlaşmazlık müdahalesi ile %100 iadeli iptal edildi.')">⚖️ Tam İadeli İptal</button>
                        `}
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      ${(sec === 'all' || sec === 'reviews') ? `
        <div class="panel-card">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:12px;">🚩 4. Yorum ve Şikayet Moderasyonu (Spam / Uygunsuz İçerik Denetimi)</h2>
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>İlan & Misafir</th>
                  <th>Puanlar</th>
                  <th>Yorum Metni & Şikayet Nedeni</th>
                  <th>Durum</th>
                  <th>Moderasyon Kararı</th>
                </tr>
              </thead>
              <tbody>
                ${d.reviews.map(rv => `
                  <tr>
                    <td>
                      <strong>${app.escapeHtml(rv.listingTitle)}</strong><br/>
                      <span style="font-size:0.75rem;color:var(--slate-500);">${app.escapeHtml(rv.guestName)}</span>
                    </td>
                    <td>★ ${rv.overallRating} (${rv.cleanlinessRating}/${rv.locationRating}/${rv.communicationRating})</td>
                    <td>
                      <div>${app.escapeHtml(rv.comment)}</div>
                      ${rv.reportReason ? `<div style="font-size:0.75rem;color:var(--rose-600);font-weight:700;margin-top:4px;">🚩 Rapor: ${app.escapeHtml(rv.reportReason)}</div>` : ''}
                    </td>
                    <td><span class="status-pill ${rv.status}">${rv.status === 'flagged' ? '🚩 ŞİKAYET EDİLDİ' : (rv.status === 'removed' ? '🗑️ KALDIRILDI' : '✓ ONAYLI')}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;">
                        <button class="btn btn-success btn-sm" onclick="adminApp.moderateReview(${rv.id}, 'approved')">✓ Onayla / Tut</button>
                        <button class="btn btn-danger btn-sm" onclick="adminApp.moderateReview(${rv.id}, 'removed')">🗑️ Yorumu Kaldır</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  },

  closeModal() {
    const modal = document.getElementById('modalContainer');
    if (modal) modal.innerHTML = '';
  },

  openRejectListingModal(listingId) {
    const d = this.state.adminData;
    const listing = d && d.listings ? d.listings.find(item => item.id === listingId) : null;
    const modal = document.getElementById('modalContainer');
    if (!modal) return;

    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) adminApp.closeModal()">
        <div class="modal-box" style="max-width:540px;">
          <h3 style="font-size:1.18rem;font-weight:800;color:#be123c;margin-bottom:6px;">
            🚫 İlanı Reddet / Yayından Çıkart
          </h3>
          <p style="font-size:0.84rem;color:var(--slate-600);margin-bottom:14px;">
            <strong>${listing ? app.escapeHtml(listing.title) : `#${listingId}`}</strong> ilanının neden reddedildiğini veya yayından çıkartıldığını aşağıdaki listeden seçiniz. Bu gerekçe ev sahibine doğrudan gösterilecektir.
          </p>

          <form onsubmit="event.preventDefault(); adminApp.submitRejectListing(${listingId}, this)">
            <div class="form-group">
              <label>Reddetme / Yayından Çıkartma Gerekçesi (Listeden Seçiniz)</label>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
                ${this.listingRejectReasons.map((reason, idx) => `
                  <label style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--slate-200);border-radius:10px;cursor:pointer;background:#fff;font-size:0.84rem;font-weight:500;color:var(--slate-800);">
                    <input type="radio" name="rejectReason" value="${app.escapeHtml(reason)}" ${idx === 0 ? 'checked' : ''} style="accent-color:var(--brand);width:16px;height:16px;" />
                    <span>${app.escapeHtml(reason)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--slate-200);">
              <button type="button" class="btn btn-outline" onclick="adminApp.closeModal()">Vazgeç</button>
              <button type="submit" class="btn btn-danger">🚫 Sebebi Onayla ve Yayından Çıkart</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async submitRejectListing(listingId, form) {
    const fd = new FormData(form);
    const selectedReason = fd.get('rejectReason') || this.listingRejectReasons[0];
    this.closeModal();
    await this.moderateListing(listingId, 'rejected', selectedReason);
  },

  openSuspendUserModal(userId) {
    const d = this.state.adminData;
    const targetUser = d && d.users ? d.users.find(item => item.id === userId) : null;
    const modal = document.getElementById('modalContainer');
    if (!modal) return;

    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) adminApp.closeModal()">
        <div class="modal-box" style="max-width:540px;">
          <h3 style="font-size:1.18rem;font-weight:800;color:#b45309;margin-bottom:6px;">
            ⏸️ Kullanıcı Hesabını Askıya Al
          </h3>
          <p style="font-size:0.84rem;color:var(--slate-600);margin-bottom:14px;">
            <strong>${targetUser ? app.escapeHtml(targetUser.name) : `#${userId}`}</strong> kullanıcısının hesabını askıya alma gerekçesini seçiniz. Kullanıcı giriş yapmaya çalıştığında bu gerekçe kendisine gösterilecek ve girişi engellenecektir.
          </p>

          <form onsubmit="event.preventDefault(); adminApp.submitSuspendUser(${userId}, this)">
            <div class="form-group">
              <label>Askıya Alma Gerekçesi (Listeden Seçiniz)</label>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px;">
                ${this.userSuspendReasons.map((reason, idx) => `
                  <label style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--slate-200);border-radius:10px;cursor:pointer;background:#fff;font-size:0.84rem;font-weight:500;color:var(--slate-800);">
                    <input type="radio" name="suspendReason" value="${app.escapeHtml(reason)}" ${idx === 0 ? 'checked' : ''} style="accent-color:#d97706;width:16px;height:16px;" />
                    <span>${app.escapeHtml(reason)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid var(--slate-200);">
              <button type="button" class="btn btn-outline" onclick="adminApp.closeModal()">Vazgeç</button>
              <button type="submit" class="btn btn-primary" style="background:#d97706;border-color:#d97706;">⏸️ Seçilen Gerekçeyle Askıya Al</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async submitSuspendUser(userId, form) {
    const fd = new FormData(form);
    const selectedReason = fd.get('suspendReason') || this.userSuspendReasons[0];
    this.closeModal();
    await this.updateUser(userId, { status: 'suspended', statusReason: selectedReason });
  },

  async updateUser(userId, payload) {
    try {
      const res = await app.api(`/api/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      app.toast(res.message, 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
  },

  async moderateListing(listingId, status, moderationNote) {
    try {
      const res = await app.api(`/api/admin/listings/${listingId}/moderate`, {
        method: 'PUT',
        body: JSON.stringify({ status, moderationNote })
      });
      app.toast(res.message, 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
  },

  async deleteListing(listingId) {
    try {
      const res = await app.api(`/api/listings/${listingId}`, { method: 'DELETE' });
      app.toast(res.message, 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
  },

  async updateReservation(reservationId, status, reason = '') {
    try {
      const res = await app.api(`/api/reservations/${reservationId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, reason })
      });
      app.toast(res.message, 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
  },

  async moderateReview(reviewId, status) {
    try {
      const res = await app.api(`/api/admin/reviews/${reviewId}/moderate`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      app.toast(res.message, 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
  }
};
