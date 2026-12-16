// ÖN YÜZ KATMAN 4: UYGULAMA KONTROLCÜ VE YÖNLENDİRME KATMANI (Router & Layout Controller Layer)
try {
  const _initialSavedTheme = typeof localStorage !== 'undefined' ? localStorage.getItem('staynova_theme') : null;
  if (_initialSavedTheme === 'dark' || _initialSavedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', _initialSavedTheme);
  }
} catch (_) {}

Object.assign(app, {
  getCurrentTheme() {
    try {
      const attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'dark' || attr === 'light') return attr;
      const saved = localStorage.getItem('staynova_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {}
    return 'light';
  },

  applyTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    try {
      document.documentElement.setAttribute('data-theme', normalized);
      if (document.body) {
        document.body.classList.toggle('dark-theme', normalized === 'dark');
      }
      localStorage.setItem('staynova_theme', normalized);
    } catch (_) {}
    this.updateThemeToggleButtons();
    if (typeof this.updateWorldMapTheme === 'function') {
      this.updateWorldMapTheme();
    }
  },

  toggleTheme(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const next = this.getCurrentTheme() === 'dark' ? 'light' : 'dark';
    this.applyTheme(next);
  },

  renderThemeToggleHtml() {
    const isDark = this.getCurrentTheme() === 'dark';
    const icon = isDark ? '☀️' : '🌙';
    const title = isDark ? 'Açık Moda Geç' : 'Karanlık Moda Geç';
    return `
      <button type="button"
              class="theme-toggle-btn"
              onclick="app.toggleTheme(event)"
              title="${title}"
              aria-label="${title}">
        <span class="theme-toggle-icon">${icon}</span>
      </button>
    `;
  },

  updateThemeToggleButtons() {
    const isDark = this.getCurrentTheme() === 'dark';
    const icon = isDark ? '☀️' : '🌙';
    const title = isDark ? 'Açık Moda Geç' : 'Karanlık Moda Geç';
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.setAttribute('title', title);
      btn.setAttribute('aria-label', title);
      const iconEl = btn.querySelector('.theme-toggle-icon');
      if (iconEl) iconEl.textContent = icon;
    });
  },

  renderHostModeToggleHtml() {
    const u = this.state.user;
    if (u && u.role === 'admin') return '';
    const isHost = Boolean(u && u.role === 'host');
    const title = !u
      ? 'Ev Sahipliği yapmak için giriş yapın'
      : isHost
        ? 'Ev Sahipliği modu aktif — Misafir moduna dönmek için tıklayın'
        : 'Ev Sahipliği moduna geç ve ilanlarını yönet';
    return `
      <button type="button"
              class="host-mode-nav-btn ${isHost ? 'is-host-active' : ''}"
              onclick="app.toggleHostModeFromNavbar(event)"
              aria-pressed="${isHost ? 'true' : 'false'}"
              title="${title}">
        ${isHost ? '<span class="host-mode-dot" aria-hidden="true"></span>' : ''}
        <span class="host-mode-label">Ev Sahipliği Yapın</span>
      </button>
    `;
  },

  async toggleHostModeFromNavbar(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    this.closeMobileNav();
    if (typeof this.closeUserMenu === 'function') this.closeUserMenu();
    if (!this.state.user) {
      this.toast('Ev sahipliği modunu açmak için lütfen giriş yapın veya üye olun.', 'info');
      this.openAuthPortal('guest');
      return;
    }
    if (this.state.user.role === 'admin') return;
    const nextRole = this.state.user.role === 'host' ? 'guest' : 'host';
    if (typeof this.switchUserRole === 'function') {
      await this.switchUserRole(nextRole);
    }
  },

  mobileNavOpen: false,

  toggleMobileNav(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    this.mobileNavOpen = !this.mobileNavOpen;
    if (this.mobileNavOpen && typeof this.closeUserMenu === 'function') {
      this.closeUserMenu();
    }
    const navEl = document.getElementById('mainNavLinks');
    const btnEl = document.getElementById('mobileNavToggleBtn');
    if (navEl) navEl.classList.toggle('mobile-open', this.mobileNavOpen);
    if (btnEl) {
      btnEl.classList.toggle('open', this.mobileNavOpen);
      btnEl.setAttribute('aria-expanded', this.mobileNavOpen ? 'true' : 'false');
    }
  },

  closeMobileNav() {
    this.mobileNavOpen = false;
    const navEl = document.getElementById('mainNavLinks');
    const btnEl = document.getElementById('mobileNavToggleBtn');
    if (navEl) navEl.classList.remove('mobile-open');
    if (btnEl) {
      btnEl.classList.remove('open');
      btnEl.setAttribute('aria-expanded', 'false');
    }
  },

  renderMobileHamburgerBtnHtml() {
    const isOpen = Boolean(this.mobileNavOpen);
    return `
      <button type="button"
              id="mobileNavToggleBtn"
              class="mobile-nav-toggle-btn ${isOpen ? 'open' : ''}"
              onclick="app.toggleMobileNav(event)"
              aria-label="Gezinme Menüsünü Aç/Kapat"
              aria-expanded="${isOpen ? 'true' : 'false'}"
              title="Menü">
        <span class="hamburger-bar"></span>
        <span class="hamburger-bar"></span>
        <span class="hamburger-bar"></span>
      </button>
    `;
  },

  ensureScrollTopButton() {
    if (typeof document === 'undefined' || !document.body) return;
    let btn = document.getElementById('scrollTopBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'scrollTopBtn';
      btn.type = 'button';
      btn.className = 'scroll-top-btn';
      btn.setAttribute('title', 'Yukarı Çık');
      btn.setAttribute('aria-label', 'Sayfanın en üstüne çık');
      btn.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 19V5"></path>
          <path d="M5 12l7-7 7 7"></path>
        </svg>
      `;
      btn.addEventListener('click', () => this.scrollToTop());
      document.body.appendChild(btn);
    }
    const st = (typeof window !== 'undefined' ? (window.scrollY || window.pageYOffset) : 0) ||
               (document.documentElement ? document.documentElement.scrollTop : 0) ||
               (document.body ? document.body.scrollTop : 0) || 0;
    btn.classList.toggle('visible', st > 220);
  },

  scrollToTop() {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  buildRouteHash(view, payload = null) {
    const v = view || 'explore';
    if (v === 'listing-detail' && payload !== null && payload !== undefined) {
      return `#listing-detail/${payload}`;
    }
    if (v === 'wizard' && payload !== null && payload !== undefined) {
      return `#wizard/${payload}`;
    }
    return `#${v}`;
  },

  parseRouteHash(hashStr) {
    const raw = String(hashStr || '').replace(/^#+/, '').trim();
    if (!raw) return { view: 'explore', payload: null };
    const parts = raw.split('/');
    const view = parts[0] || 'explore';
    const param = parts[1] !== undefined && parts[1] !== ''
      ? (isNaN(Number(parts[1])) ? parts[1] : Number(parts[1]))
      : null;
    const validViews = ['explore', 'listing-detail', 'favorites', 'trips', 'finance', 'messages', 'host', 'wizard', 'profile', 'auth'];
    if (!validViews.includes(view)) return { view: 'explore', payload: null };
    return { view, payload: param };
  },

  syncHistoryEntry(view, payload = null, replace = false) {
    if (typeof window === 'undefined' || !window.history) return;
    const targetHash = this.buildRouteHash(view, payload);
    const stateObj = { view, payload };
    try {
      if (replace || window.location.hash === targetHash) {
        window.history.replaceState(stateObj, '', targetHash);
      } else {
        window.history.pushState(stateObj, '', targetHash);
      }
    } catch (_) {
      window.location.hash = targetHash;
    }
  },

  triggerAuthHomeRedirect(mode = 'login', userName = '') {
    const existing = document.getElementById('authRedirectOverlay');
    if (existing) existing.remove();

    const isLogout = mode === 'logout';
    const titleText = isLogout
      ? 'Oturumunuz Kapatıldı'
      : `Hoş Geldiniz${userName ? `, ${this.escapeHtml(userName)}` : ''}!`;
    const subText = 'Anasayfaya yönlendiriliyorsunuz...';
    const iconHtml = isLogout ? '👋' : '✦';

    const overlay = document.createElement('div');
    overlay.id = 'authRedirectOverlay';
    overlay.className = 'auth-redirect-overlay';
    overlay.innerHTML = `
      <div class="auth-redirect-card">
        <div class="auth-redirect-icon">${iconHtml}</div>
        <div style="font-size:1.12rem;font-weight:700;color:var(--slate-900);">${titleText}</div>
        <div style="font-size:0.84rem;color:var(--slate-500);">${subText}</div>
        <div class="auth-redirect-progress"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    this._forceHeroHomeAnim = true;
    this._heroAnimUntil = Date.now() + 750;

    setTimeout(() => {
      this.navigate('explore', null, true);
    }, 180);

    setTimeout(() => {
      overlay.remove();
    }, 680);
  },

  async init() {
    this.applyTheme(this.getCurrentTheme());
    this.ensureScrollTopButton();
    try {
      if (this.state.token) {
        await this.fetchMe();
        if (this.state.user && this.state.user.role === 'admin') {
          this.state.token = null;
          this.state.user = null;
          this.state.jwtInfo = null;
        }
      }
      await this.refreshAllData();
    } catch (err) {
      console.error('StayNova başlatma hatası:', err);
    } finally {
      this.bindExternalSyncEvents();
      const initialRoute = this.parseRouteHash(typeof window !== 'undefined' ? window.location.hash : '');
      const authRequiredViews = ['favorites', 'trips', 'finance', 'messages', 'host', 'wizard', 'profile'];

      if (initialRoute.view === 'auth' && this.state.user) {
        this.state.currentView = 'explore';
        this.syncHistoryEntry('explore', null, true);
        this.renderAll();
      } else if (!this.state.user && authRequiredViews.includes(initialRoute.view)) {
        this.state.currentView = 'explore';
        this.syncHistoryEntry('explore', null, true);
        this.renderAll();
      } else if (initialRoute.view === 'listing-detail' && initialRoute.payload) {
        this.syncHistoryEntry('listing-detail', initialRoute.payload, true);
        await this.openListingDetail(initialRoute.payload);
      } else {
        this.state.currentView = initialRoute.view || 'explore';
        if (this.state.currentView === 'wizard') {
          this.initWizard(initialRoute.payload);
        }
        this.syncHistoryEntry(this.state.currentView, initialRoute.payload, true);
        this.renderAll();
      }
      if (this.state.user) {
        setTimeout(() => this.checkAndShowHostAlerts(), 220);
      }
    }
  },

  getUnreadHostAlerts() {
    const u = this.state.user;
    if (!u || !Array.isArray(u.hostAlerts)) return [];
    return u.hostAlerts.filter(a => a && !a.acknowledged);
  },

  checkAndShowHostAlerts() {
    if (typeof window !== 'undefined' && window.IS_ADMIN_PORTAL) return;
    const unread = this.getUnreadHostAlerts();
    if (!unread.length) return;
    const modal = document.getElementById('modalContainer');
    if (!modal) return;
    if (modal.querySelector('.host-alert-notice-modal')) return;
    this.showHostAlertsModal(unread);
  },

  showHostAlertsModal(alerts) {
    const modal = document.getElementById('modalContainer');
    if (!modal || !alerts || !alerts.length) return;

    const hasRemoved = alerts.some(a => a.action === 'removed');
    const accent = hasRemoved ? '#e11d48' : '#d97706';
    const alertIds = alerts.map(a => a.id).filter(Boolean);
    const primaryListingId = alerts[0] && alerts[0].listingId ? Number(alerts[0].listingId) : 0;

    modal.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box host-alert-notice-modal" style="max-width:580px;padding:24px 22px;">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
            <div style="width:56px;height:56px;border-radius:16px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:1.85rem;background:${hasRemoved ? 'rgba(225,29,72,0.12)' : 'rgba(245,158,11,0.15)'};border:1.5px solid ${hasRemoved ? 'rgba(225,29,72,0.35)' : 'rgba(245,158,11,0.4)'};">
              ${hasRemoved ? '🚫' : '⚠️'}
            </div>
            <div>
              <div style="font-size:0.72rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:${accent};">
                STAYNOVA YÖNETİM & KALİTE DENETİM BİLDİRİMİ
              </div>
              <h3 style="font-size:1.22rem;font-weight:800;margin:2px 0 0;color:var(--slate-900);">
                ${hasRemoved ? 'İlanınız Hakkında Yayından Kaldırma Kararı' : 'İlanınız Hakkında Resmi Kalite İhtarı'}
              </h3>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;max-height:54vh;overflow-y:auto;padding-right:4px;margin-bottom:16px;">
            ${alerts.map(a => {
              const isRem = a.action === 'removed';
              const dtStr = a.createdAt ? new Date(a.createdAt).toLocaleString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
              const reasonsList = Array.isArray(a.reasons) && a.reasons.length > 0
                ? a.reasons
                : (a.summary ? [a.summary] : ['Kalite standartları incelemesi sonucu işlem uygulanmıştır.']);
              return `
                <div style="padding:14px;border-radius:14px;background:${isRem ? 'rgba(225,29,72,0.07)' : 'rgba(245,158,11,0.09)'};border:1px solid ${isRem ? 'rgba(225,29,72,0.3)' : 'rgba(245,158,11,0.38)'};">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                    <div style="font-weight:800;font-size:0.95rem;color:var(--slate-900);">
                      🏠 ${this.escapeHtml(a.listingTitle || 'İlanınız')}
                    </div>
                    <span class="status-pill ${isRem ? 'cancelled' : 'pending'}" style="font-size:0.7rem;">
                      ${isRem ? '🚫 İlan Yayından Kaldırıldı' : `⚠️ Resmi İhtar (#${a.warningNumber || 1})`}
                    </span>
                  </div>

                  <div style="font-size:0.78rem;font-weight:800;color:${isRem ? '#be123c' : '#b45309'};margin-bottom:5px;">
                    Bildirilen Gerekçeler:
                  </div>
                  <ul style="margin:0 0 8px 18px;padding:0;font-size:0.83rem;color:var(--slate-800);line-height:1.5;">
                    ${reasonsList.map(r => `<li style="margin-bottom:3px;">${this.escapeHtml(r)}</li>`).join('')}
                  </ul>

                  ${a.customNote ? `
                    <div style="margin-top:8px;padding:9px 11px;border-radius:10px;background:rgba(15,23,42,0.05);border-left:3px solid ${isRem ? '#e11d48' : '#d97706'};font-size:0.82rem;color:var(--slate-700);">
                      <strong>Yönetici Notu:</strong> ${this.escapeHtml(a.customNote)}
                    </div>
                  ` : ''}

                  ${dtStr ? `<div style="margin-top:8px;font-size:0.71rem;color:var(--slate-500);text-align:right;">🕒 ${this.escapeHtml(dtStr)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>

          <p style="font-size:0.78rem;color:var(--slate-500);margin-bottom:16px;">
            ${hasRemoved
              ? 'Belirtilen eksiklikleri giderdikten sonra ilanınızı düzenleyerek yeniden yönetici moderasyon onayına gönderebilirsiniz.'
              : 'Benzer düşük puanlı şikayetlerin tekrarlanması halinde ilanınız sistem tarafından otomatik olarak yayından kaldırılacaktır.'}
          </p>

          <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--slate-200);">
            ${primaryListingId > 0 ? `
              <button type="button" class="btn btn-outline" onclick="app.acknowledgeAndEditAlertListing(${primaryListingId}, ${JSON.stringify(alertIds).replace(/"/g, '&quot;')})">
                ✏️ İlanı Düzenle
              </button>
            ` : ''}
            <button type="button" class="btn btn-primary" style="background:${accent};border-color:${accent};" onclick="app.acknowledgeHostAlerts(${JSON.stringify(alertIds).replace(/"/g, '&quot;')})">
              ✓ Okudum, Anladım
            </button>
          </div>
        </div>
      </div>
    `;
  },

  async acknowledgeHostAlerts(alertIds = []) {
    try {
      const res = await this.api('/api/users/me/alerts/acknowledge', {
        method: 'POST',
        body: JSON.stringify({ alertIds })
      });
      if (res && res.user) {
        this.state.user = res.user;
      } else if (this.state.user && Array.isArray(this.state.user.hostAlerts)) {
        const setIds = new Set(alertIds);
        this.state.user.hostAlerts = this.state.user.hostAlerts.map(a => (!alertIds.length || setIds.has(a.id)) ? { ...a, acknowledged: true } : a);
      }
    } catch (_) {
      if (this.state.user && Array.isArray(this.state.user.hostAlerts)) {
        this.state.user.hostAlerts = this.state.user.hostAlerts.map(a => ({ ...a, acknowledged: true }));
      }
    }
    this.closeModal();
  },

  async acknowledgeAndEditAlertListing(listingId, alertIds = []) {
    await this.acknowledgeHostAlerts(alertIds);
    if (this.state.user && this.state.user.role !== 'host' && typeof this.switchUserRole === 'function') {
      await this.switchUserRole('host', { silent: true });
    }
    this.navigate('wizard', listingId);
  },

  bindExternalSyncEvents() {
    if (typeof window === 'undefined' || this._externalSyncBound || window.IS_ADMIN_PORTAL) return;
    this._externalSyncBound = true;
    const syncHandler = async () => {
      if (this._isExternalSyncing) return;
      if (this.state.currentView === 'wizard' || this.state.currentView === 'auth') return;
      const modal = document.getElementById('modalContainer');
      if (modal && modal.innerHTML.trim() !== '') return;
      this._isExternalSyncing = true;
      try {
        if (this.state.token) {
          await this.fetchMe();
        }
        await this.refreshAllData();
        if (this.state.currentView === 'listing-detail' && this.state.selectedListing) {
          await this.openListingDetail(this.state.selectedListing.id);
        } else {
          this.renderAll();
        }
        this.checkAndShowHostAlerts();
      } catch (_) {
      } finally {
        this._isExternalSyncing = false;
      }
    };
    window.addEventListener('storage', (e) => {
      if (!e.key || e.key === 'staynova_local_db_v1' || e.key === 'staynova_sync_ping') {
        syncHandler();
      }
    });
  },

  logout() {
    if (this.state.currentView === 'wizard') {
      this.promptLeaveWizard('explore', null, () => {
        this._performLogout();
      });
      return;
    }
    this._performLogout();
  },

  _performLogout() {
    this.state.token = null;
    this.state.user = null;
    this.state.jwtInfo = null;
    this.state.favoriteIds = [];
    this.state.favorites = [];
    this.state.reservations = [];
    this.state.hostReservations = [];
    this.state.threads = [];
    this.state.activeThreadKey = null;
    this.state.showArchivedThreads = false;
    localStorage.removeItem('staynova_jwt');
    this.toast('Oturumunuz güvenli bir şekilde kapatıldı.', 'info');
    this.triggerAuthHomeRedirect('logout');
  },

  openAuthPortal(modeOrRole = 'login', maybeMode = null) {
    const resolvedMode = (maybeMode === 'register' || maybeMode === 'login')
      ? maybeMode
      : (modeOrRole === 'register' ? 'register' : 'login');
    this.state.authPortal.mode = resolvedMode;
    this.navigate('auth');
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

  _pendingWizardLeave: null,

  navigate(view, payload = null, force = false, options = {}) {
    this.closeMobileNav();

    // İlan oluşturma veya düzenleme ekranındayken başka sayfaya geçilmek istendiğinde teyit uyarısı göster
    if (!force && this.state.currentView === 'wizard' && view !== 'wizard') {
      this.promptLeaveWizard(view, payload);
      return;
    }

    // Giriş yapmamış kullanıcılar üyelik gerektiren sayfalara tıkladığında giriş portalına yönlendir
    const authRequiredViews = ['favorites', 'trips', 'finance', 'messages', 'host', 'wizard', 'profile'];
    if (!this.state.user && authRequiredViews.includes(view)) {
      this.toast('Bu sayfayı görüntülemek için lütfen giriş yapınız.', 'info');
      this.openAuthPortal('guest', 'login');
      return;
    }

    if (view === 'messages') {
      if (this.state.threads) {
        this.state.threads.forEach(t => { t.unreadCount = 0; });
      }
      if (typeof this.markAllMessagesAsRead === 'function') {
        this.markAllMessagesAsRead();
      }
    }
    if (view === 'finance') {
      const allHostTx = (this.state.payments && this.state.payments.hostTransactions) || [];
      this._seenFinanceTxCount = allHostTx.length;
    }

    this._pendingWizardLeave = null;
    this.state.currentView = view;

    if (!options || !options.fromHistory) {
      this.syncHistoryEntry(view, payload, Boolean(options && options.replaceHistory));
    }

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

  promptLeaveWizard(targetView, payload = null, onConfirmCallback = null) {
    this._pendingWizardLeave = { view: targetView, payload, callback: onConfirmCallback };
    const modal = document.getElementById('modalContainer');
    if (!modal) {
      if (confirm('İlan oluşturmadan çıkmak istediğinizden emin misiniz?\n\nYaptığınız değişiklikler kaydedilmeyecektir.')) {
        if (onConfirmCallback) onConfirmCallback();
        else this.navigate(targetView, payload, true);
      }
      return;
    }
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:480px;text-align:center;padding:32px 24px;border-radius:20px;box-shadow:var(--shadow-xl);">
          <div style="width:64px;height:64px;border-radius:50%;background:#fef2f2;color:#dc2626;font-size:2rem;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;border:2px solid #fee2e2;">
            ⚠️
          </div>
          <h3 style="font-size:1.26rem;font-weight:700;color:var(--slate-900);margin-bottom:10px;">
            İlan oluşturmadan çıkmak istediğinizden emin misiniz?
          </h3>
          <p style="font-size:0.9rem;color:var(--slate-600);line-height:1.55;margin-bottom:24px;">
            Girdiğiniz ilan bilgileri ve yaptığınız düzenlemeler henüz kaydedilmedi. Başka bir sayfaya geçerseniz doldurduğunuz tüm veriler kaybolacaktır.
          </p>
          <div style="display:flex;gap:12px;justify-content:center;">
            <button class="btn btn-outline" style="flex:1;padding:11px 16px;font-weight:600;" onclick="app.closeModal()">
              ← İlanı Doldurmaya Devam Et
            </button>
            <button class="btn btn-primary" style="flex:1;padding:11px 16px;font-weight:600;background:#dc2626;border-color:#dc2626;" onclick="app.proceedLeaveWizard()">
              Evet, Çıkış Yap
            </button>
          </div>
        </div>
      </div>
    `;
  },

  proceedLeaveWizard() {
    this.closeModal();
    if (this._pendingWizardLeave) {
      const { view, payload, callback } = this._pendingWizardLeave;
      this._pendingWizardLeave = null;
      if (callback) {
        callback();
      } else {
        this.navigate(view, payload, true);
      }
    }
  },

  _lastAnimKey: '',
  _forceHeroHomeAnim: false,
  _heroAnimUntil: 0,

  renderAll() {
    const root = document.getElementById('appRoot');
    if (!root) return;

    // İlan oluşturma sihirbazı adımları arasında (1 -> 2 -> 3 vb.) geçerken yumuşak geçiş olmaması için animKey yalnızca sayfa görünümünü (currentView) takip eder.
    // auth, wizard ve tam ekran manzara arka planlı messages sayfasında #appRoot üzerinde transform uygulanmaz (position:fixed arka planın ilk anda yarım görünmesini önler).
    const animKey = this.state.currentView;
    const isHeroHomeTransition = Boolean(this._forceHeroHomeAnim || (this._heroAnimUntil && Date.now() < this._heroAnimUntil));
    const shouldAnimateView = this._lastAnimKey !== animKey && this.state.currentView !== 'auth' && this.state.currentView !== 'wizard' && this.state.currentView !== 'messages' && this.state.currentView !== 'favorites';
    this._lastAnimKey = animKey;

    if (typeof document !== 'undefined' && document.body) {
      document.body.classList.toggle('messages-view-active', this.state.currentView === 'messages');
      document.body.classList.toggle('favorites-view-active', this.state.currentView === 'favorites');
    }

    const updateDom = () => {
      this.renderHeader();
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

      if (isHeroHomeTransition && this.state.currentView === 'explore') {
        root.classList.remove('view-transition-enter');
        if (this._forceHeroHomeAnim) {
          this._forceHeroHomeAnim = false;
          root.classList.remove('auth-home-transition-enter');
          void root.offsetWidth;
          root.classList.add('auth-home-transition-enter');
        }
      } else if (shouldAnimateView) {
        root.classList.remove('auth-home-transition-enter');
        root.classList.remove('view-transition-enter');
        void root.offsetWidth;
        root.classList.add('view-transition-enter');
      } else {
        root.classList.remove('auth-home-transition-enter');
        root.classList.remove('view-transition-enter');
      }
    };

    updateDom();

    if (this.state.currentView === 'explore' && this.state.filters && this.state.filters.showMap) {
      if (typeof this.initInteractiveWorldMap === 'function') {
        setTimeout(() => this.initInteractiveWorldMap(), 0);
      }
    } else if (typeof this.destroyInteractiveWorldMap === 'function') {
      this.destroyInteractiveWorldMap();
    }
  },

  renderHeader() {
    const headerEl = document.getElementById('mainHeader') || document.querySelector('.main-header');
    if (headerEl) {
      const st = (typeof window !== 'undefined' ? (window.scrollY || window.pageYOffset) : 0) || (document.documentElement ? document.documentElement.scrollTop : 0) || (document.body ? document.body.scrollTop : 0) || 0;
      if (st > 20) {
        headerEl.classList.add('scrolled');
      } else {
        headerEl.classList.remove('scrolled');
      }
    }
    const navEl = document.getElementById('mainNavLinks');
    const userEl = document.getElementById('headerUserArea');
    if (!navEl || !userEl) return;
    const u = this.state.user;
    const cv = this.state.currentView;

    let financeBadge = null;
    const rawUnreadCount = (this.state.threads || []).reduce((acc, t) => acc + (t.unreadCount || 0), 0);
    const unreadMsgCount = cv === 'messages' ? 0 : rawUnreadCount;
    if (cv === 'messages' && rawUnreadCount > 0 && typeof this.markAllMessagesAsRead === 'function') {
      this.markAllMessagesAsRead();
    }
    const validFavs = (this.state.favorites || []).filter(f => f && f.id);
    const favCount = validFavs.length;
    this.state.favoriteIds = validFavs.map(f => f.id);

    // Giriş yapmayan kullanıcıda navbarda yalnızca "Keşfet" sekmesi yer alır
    const tabs = [{ id: 'explore', label: '🔍 Keşfet' }];

    if (u) {
      // Ev sahibi için ödemeler & faturalar sekmesinde yeni alınan kiralama sayısı rozeti
      if (['host', 'admin'].includes(u.role)) {
        const allHostTx = (this.state.payments && this.state.payments.hostTransactions) || [];
        const myHostTx = allHostTx.filter(t => !u.id || t.hostId === u.id);
        const newSalesCount = myHostTx.filter(t => {
          const p = t.payment || {};
          const isPaid = (p.paymentStatus === 'paid' || p.payment_status === 'paid');
          return isPaid && ['confirmed', 'pending'].includes(t.status);
        }).length;
        const unseenSales = Math.max(0, newSalesCount - (this._seenFinanceTxCount || 0));
        if (unseenSales > 0 && cv !== 'finance') {
          financeBadge = unseenSales;
        }
      }

      tabs.push(
        { id: 'favorites', label: '❤️ Favorilerim' },
        { id: 'trips', label: '🧳 Rezervasyonlarım' },
        { id: 'finance', label: '💳 Ödemeler', badge: financeBadge },
        { id: 'messages', label: '💬 Mesajlar', badge: unreadMsgCount || null }
      );

      if (u.role === 'host') {
        tabs.push({ id: 'host', label: '🏠 İlan Yönetimi' });
      }
    }

    const hostTabAnim = this._hostTabAnim || null;
    this._hostTabAnim = null;

    navEl.innerHTML = tabs.map(t => {
      const isHostTab = t.id === 'host';
      const animClass = (isHostTab && hostTabAnim === 'enter') ? ' nav-tab-host-enter' : '';
      const idAttr = isHostTab ? ' id="navHostTab"' : '';
      return `
      <button${idAttr} class="nav-tab ${cv === t.id || (isHostTab && cv === 'wizard') ? 'active' : ''}${animClass}" onclick="app.navigate('${t.id}')">
        <span>${t.label}</span>
        ${t.badge ? `<span class="nav-badge">${t.badge}</span>` : ''}
      </button>
    `;
    }).join('');
    navEl.classList.toggle('mobile-open', Boolean(this.mobileNavOpen));

    if (u) {
      const roleLabels = { guest: 'Misafir', host: 'Ev Sahibi', admin: 'Yönetici' };
      const totalNotifCount = (Number(financeBadge) || 0) + (Number(unreadMsgCount) || 0);

      userEl.innerHTML = `
        ${this.renderHostModeToggleHtml()}
        ${this.renderThemeToggleHtml()}
        <div class="user-menu-wrapper" style="position:relative;">
          <div class="user-avatar-btn" onclick="app.toggleUserMenu(event)" title="${this.escapeHtml(u.name)} (${roleLabels[u.role] || u.role})">
            <img src="${this.escapeHtml(u.avatar)}" alt="${this.escapeHtml(u.name)}" />
            ${totalNotifCount > 0 ? `<span class="avatar-badge-dot" title="${totalNotifCount} yeni bildirim">${totalNotifCount}</span>` : ''}
          </div>

          <div class="user-dropdown-menu" id="userDropdownMenu" style="display:none;" onclick="event.stopPropagation()">
            <div class="user-dropdown-header">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <div style="font-size:0.96rem;font-weight:800;color:var(--slate-900);">${this.escapeHtml(u.name)}</div>
                <span class="role-badge ${u.role}">${roleLabels[u.role] || u.role}</span>
              </div>
              <div style="font-size:0.75rem;color:var(--slate-500);margin-top:3px;">${this.escapeHtml(u.email)}</div>
            </div>

            ${(financeBadge || unreadMsgCount) ? `
              <div class="user-dropdown-divider"></div>
              <div style="font-size:0.68rem;font-weight:800;color:var(--slate-400);text-transform:uppercase;padding:4px 14px 2px;letter-spacing:0.04em;">Yeni Bildirimler</div>
              ${financeBadge ? `
                <button class="user-dropdown-item" onclick="app.navigateFromUserMenu('finance')" style="color:var(--emerald-600);background:rgba(5,150,105,0.08);font-weight:700;">
                  <span class="dropdown-item-icon">💳</span>
                  <span style="flex:1;">Yeni Alınan Ödemeler</span>
                  <span class="nav-badge" style="background:var(--emerald-600);">${financeBadge}</span>
                </button>
              ` : ''}
              ${unreadMsgCount ? `
                <button class="user-dropdown-item" onclick="app.navigateFromUserMenu('messages')" style="color:var(--brand);background:rgba(255,56,92,0.08);font-weight:700;">
                  <span class="dropdown-item-icon">💬</span>
                  <span style="flex:1;">Yeni Mesajlar</span>
                  <span class="nav-badge">${unreadMsgCount}</span>
                </button>
              ` : ''}
            ` : ''}

            <div class="user-dropdown-divider"></div>
            <button class="user-dropdown-item" onclick="app.navigateFromUserMenu('profile')">
              <span class="dropdown-item-icon">⚙️</span>
              <span>Hesap Ayarları</span>
            </button>
            <div class="user-dropdown-divider"></div>
            <button class="user-dropdown-item text-danger" onclick="app.logoutFromUserMenu()">
              <span class="dropdown-item-icon">🚪</span>
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>
        ${this.renderMobileHamburgerBtnHtml()}
      `;
    } else {
      userEl.innerHTML = `
        ${this.renderHostModeToggleHtml()}
        ${this.renderThemeToggleHtml()}
        <button class="btn btn-primary btn-sm" onclick="app.openAuthPortal('guest')" style="font-size:0.92rem;padding:8px 18px;">🔐 Giriş / Kayıt Ol</button>
        ${this.renderMobileHamburgerBtnHtml()}
      `;
    }
    this.ensureScrollTopButton();
  },

  toggleUserMenu(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    this.closeMobileNav();
    const menu = document.getElementById('userDropdownMenu');
    const chevron = document.getElementById('userMenuChevron');
    if (!menu) return;
    const isVisible = menu.style.display === 'block';
    if (isVisible) {
      menu.style.display = 'none';
      if (chevron) chevron.style.transform = 'rotate(0deg)';
    } else {
      menu.style.display = 'block';
      if (chevron) chevron.style.transform = 'rotate(180deg)';
    }
  },

  closeUserMenu() {
    const menu = document.getElementById('userDropdownMenu');
    const chevron = document.getElementById('userMenuChevron');
    if (menu) menu.style.display = 'none';
    if (chevron) chevron.style.transform = 'rotate(0deg)';
  },

  navigateFromUserMenu(view) {
    this.closeUserMenu();
    this.navigate(view);
  },

  logoutFromUserMenu() {
    this.closeUserMenu();
    this.logout();
  },

  getListingDiscountInfo(l) {
    if (!l || !l.discountPrice || Number(l.discountPrice) >= Number(l.basePrice)) {
      return { hasDiscount: false };
    }
    const base = Number(l.basePrice);
    const disc = Number(l.discountPrice);
    const diff = base - disc;
    const isLowest7Days = l.isLowest7Days !== false;
    const hostNote = (l.discountNote && l.discountNote.trim()) ? l.discountNote.trim() : '';

    let displayNote = '';
    if (isLowest7Days && hostNote) {
      displayNote = `Son 7 günün en düşük fiyatı • ${hostNote}`;
    } else if (isLowest7Days) {
      displayNote = 'Son 7 günün en düşük fiyatı';
    } else if (hostNote) {
      displayNote = hostNote;
    }

    return {
      hasDiscount: true,
      basePrice: base,
      discountPrice: disc,
      diffPrice: diff,
      isLowest7Days,
      hostNote,
      displayNote
    };
  },

  closeModal() {
    const modal = document.getElementById('modalContainer');
    if (modal) modal.innerHTML = '';
  }
});

window.addEventListener('DOMContentLoaded', () => {
  if (typeof app !== 'undefined') {
    if (typeof app.applyTheme === 'function') app.applyTheme(app.getCurrentTheme());
    if (typeof app.ensureScrollTopButton === 'function') app.ensureScrollTopButton();
  }
  if (!window.IS_ADMIN_PORTAL) {
    app.init();
  }
});

// Tarayıcı Geri (<) ve İleri (>) butonları ile sayfalar arası gezinme (History Popstate)
window.addEventListener('popstate', (e) => {
  if (window.IS_ADMIN_PORTAL || typeof app === 'undefined') return;
  if (app.closeModal) app.closeModal();
  if (app.closeUserMenu) app.closeUserMenu();
  if (app.closeMobileNav) app.closeMobileNav();

  const route = (e.state && e.state.view)
    ? { view: e.state.view, payload: e.state.payload !== undefined ? e.state.payload : null }
    : app.parseRouteHash(window.location.hash);

  let targetView = route.view || 'explore';
  let targetPayload = route.payload;

  if (targetView === 'listing-detail' && !targetPayload && app.state.selectedListing) {
    targetPayload = app.state.selectedListing.id;
  }

  app.navigate(targetView, targetPayload, true, { fromHistory: true });
});

// Tıklanan tüm buton, sekme ve etkileşimli öğelerde yumuşak dalga (Ripple) animasyonu üretir
window.addEventListener('mousedown', (e) => {
  const target = e.target.closest('.btn, .nav-tab, .cat-pill, .amenity-chip-check, .wizard-step-tab, .loc-option-item, .cal-day, .stepper-btn, .theme-toggle-btn, .scroll-top-btn, .mobile-nav-toggle-btn');
  if (!target || target.disabled) return;
  const rect = target.getBoundingClientRect();
  target.classList.add('click-ripple-host');
  const wave = document.createElement('span');
  wave.className = 'click-ripple-wave';
  wave.style.left = `${e.clientX - rect.left}px`;
  wave.style.top = `${e.clientY - rect.top}px`;
  target.appendChild(wave);
  setTimeout(() => wave.remove(), 560);
});

// Sayfa aşağı kaydırıldığında navbarda yüzen ada (floating island) animasyonu ve sağ altta "Yukarı Çık" butonu görünürlüğü
window.addEventListener('scroll', () => {
  const scrollTop = (typeof window !== 'undefined' ? (window.scrollY || window.pageYOffset) : 0) || (document.documentElement ? document.documentElement.scrollTop : 0) || (document.body ? document.body.scrollTop : 0) || 0;

  const header = document.getElementById('mainHeader') || document.querySelector('.main-header');
  if (header) {
    if (scrollTop > 20) {
      if (!header.classList.contains('scrolled')) {
        header.classList.add('scrolled');
      }
    } else {
      if (header.classList.contains('scrolled')) {
        header.classList.remove('scrolled');
      }
    }
  }

  const scrollBtn = document.getElementById('scrollTopBtn');
  if (scrollBtn) {
    if (scrollTop > 220) {
      if (!scrollBtn.classList.contains('visible')) {
        scrollBtn.classList.add('visible');
      }
    } else {
      if (scrollBtn.classList.contains('visible')) {
        scrollBtn.classList.remove('visible');
      }
    }
  } else if (typeof app !== 'undefined' && typeof app.ensureScrollTopButton === 'function') {
    app.ensureScrollTopButton();
  }
}, { passive: true });

// Kullanıcı menüsü, mobil menü veya detay takvim popoverı dışında bir yere tıklandığında menüleri kapat
window.addEventListener('click', (e) => {
  if (!e.target.closest('.user-menu-wrapper')) {
    if (typeof app !== 'undefined' && app.closeUserMenu) {
      app.closeUserMenu();
    }
  }
  if (!e.target.closest('#mainNavLinks') && !e.target.closest('#adminNavLinks') && !e.target.closest('.mobile-nav-toggle-btn')) {
    if (typeof app !== 'undefined' && app.closeMobileNav) {
      app.closeMobileNav();
    }
    if (typeof adminApp !== 'undefined' && adminApp.closeMobileNav) {
      adminApp.closeMobileNav();
    }
  }
  if (!e.target.closest('.detail-date-picker-wrapper') && !e.target.closest('#detailDatesPopoverMenu')) {
    if (typeof app !== 'undefined' && app.closeDetailDatePicker) {
      app.closeDetailDatePicker();
    }
  }
});

// İlan oluşturma veya düzenleme esnasında tarayıcı sekmesi kapatılmak veya yenilenmek istendiğinde uyarı verir
window.addEventListener('beforeunload', (e) => {
  if (typeof app !== 'undefined' && app.state && app.state.currentView === 'wizard') {
    e.preventDefault();
    e.returnValue = 'İlan oluşturmadan çıkmak istediğinizden emin misiniz?';
    return e.returnValue;
  }
});

