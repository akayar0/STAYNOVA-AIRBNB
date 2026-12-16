// MODÜL 9: ADMİN YÖNETİMİ MODÜLÜ (Gizli Yönetim Portalı: Hesap & Ciro Analitiği, Kullanıcı Bazlı Finans Grafikleri, Filtreleme & Sayfalama Destekli Tüm Moderasyon Sekmeleri)
const adminApp = {
  state: {
    token: localStorage.getItem('staynova_admin_jwt') || null,
    user: null,
    jwtInfo: null,
    adminData: null,
    activeSection: 'finance', // 'finance' | 'finance-detail' | 'users' | 'listings' | 'reservations' | 'reviews'
    financeDetailMetric: 'revenue', // 'revenue' | 'commission' | 'reservations' | 'newUsers'
    financeDetailSelectedYm: null,
    financeDatePreset: '6m', // '3m' | '6m' | '12m' | 'y2026' | 'y2025' | 'all' | 'custom'
    financeDateFrom: '',
    financeDateTo: ''
  },

  filters: {
    finance: { role: 'all', search: '', sort: 'volume_desc', page: 1, pageSize: 6 },
    users: { status: 'all', role: 'all', search: '', sort: 'id_asc', page: 1, pageSize: 8 },
    listings: { status: 'all', category: 'all', search: '', sort: 'pending_first', page: 1, pageSize: 8 },
    reservations: { status: 'all', search: '', sort: 'newest', page: 1, pageSize: 8 },
    reviews: { status: 'all', criterion: 'overall', starRange: 'all', search: '', sort: 'flagged_first', page: 1, pageSize: 8 }
  },

  setAdminFilter(tabKey, field, value, focusInputId = null) {
    if (!this.filters[tabKey]) return;
    this.filters[tabKey][field] = value;
    this.filters[tabKey].page = 1;
    this.render();
    if (focusInputId) {
      const inp = document.getElementById(focusInputId);
      if (inp) {
        inp.focus();
        const len = inp.value.length;
        try { inp.setSelectionRange(len, len); } catch (_) {}
      }
    }
  },

  resetAdminFilters(tabKey) {
    const defaults = {
      finance: { role: 'all', search: '', sort: 'volume_desc', page: 1, pageSize: 6 },
      users: { status: 'all', role: 'all', search: '', sort: 'id_asc', page: 1, pageSize: 8 },
      listings: { status: 'all', category: 'all', search: '', sort: 'pending_first', page: 1, pageSize: 8 },
      reservations: { status: 'all', search: '', sort: 'newest', page: 1, pageSize: 8 },
      reviews: { status: 'all', criterion: 'overall', starRange: 'all', search: '', sort: 'flagged_first', page: 1, pageSize: 8 }
    };
    if (defaults[tabKey]) {
      this.filters[tabKey] = { ...defaults[tabKey] };
      this.render();
    }
  },

  setAdminPage(tabKey, pageNum) {
    if (!this.filters[tabKey]) return;
    this.filters[tabKey].page = Math.max(1, Number(pageNum) || 1);
    this.render();
    setTimeout(() => {
      const anchor = document.getElementById(`adminSection_${tabKey}`);
      if (anchor) {
        const y = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 92);
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 20);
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
          padding: 6px 12px;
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
        .admin-charts-grid {
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          gap: 20px;
          margin-bottom: 22px;
        }
        .admin-bar-chart-area {
          display: flex;
          gap: 10px;
          align-items: flex-end;
          height: 215px;
          padding: 18px 14px 14px;
          background: var(--slate-50);
          border: 1px solid var(--slate-200);
          border-radius: 14px;
          overflow-x: auto;
        }
        .admin-bar-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          height: 100%;
          justify-content: flex-end;
          flex: 1 0 72px;
          min-width: 72px;
        }
        .admin-bar-fill {
          width: 100%;
          max-width: 46px;
          background: linear-gradient(180deg, #ff385c 0%, #fb7185 100%);
          border-radius: 9px 9px 3px 3px;
          box-shadow: 0 6px 14px -4px rgba(255, 56, 92, 0.35);
          transition: transform 0.2s ease, filter 0.2s ease;
        }
        .admin-bar-col:hover .admin-bar-fill {
          transform: translateY(-3px);
          filter: brightness(1.06);
        }
        .admin-donut-split {
          display: grid;
          grid-template-columns: 165px 1fr;
          gap: 18px;
          align-items: center;
          background: var(--slate-50);
          border: 1px solid var(--slate-200);
          border-radius: 14px;
          padding: 16px;
          min-height: 215px;
        }
        .admin-mini-progress-track {
          width: 100%;
          min-width: 110px;
          height: 8px;
          border-radius: 999px;
          background: var(--slate-200);
          overflow: hidden;
          margin-top: 5px;
        }
        .admin-mini-progress-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #ff385c 0%, #f59e0b 100%);
        }
        .admin-cat-bar-row {
          margin-bottom: 10px;
        }
        .admin-cat-bar-row:last-child {
          margin-bottom: 0;
        }
        .admin-chart-clickable {
          cursor: pointer;
          transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
          position: relative;
        }
        .admin-chart-clickable:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 56, 92, 0.55) !important;
          box-shadow: 0 14px 30px -10px rgba(255, 56, 92, 0.22);
        }
        .admin-chart-clickable:hover .admin-chart-cta-pill {
          background: linear-gradient(135deg, #ff385c 0%, #e11d48 100%);
          color: #ffffff;
          border-color: transparent;
          transform: translateX(2px);
        }
        .admin-chart-cta-pill {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--brand);
          background: rgba(255, 56, 92, 0.09);
          border: 1px solid rgba(255, 56, 92, 0.25);
          transition: all 0.2s ease;
        }
        .admin-detail-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 16px;
        }
        .admin-date-filter-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          padding: 14px 16px;
          margin-bottom: 20px;
          border-radius: 16px;
          background: var(--surface, #ffffff);
          border: 1px solid var(--slate-200);
          box-shadow: 0 8px 22px -12px rgba(15, 23, 42, 0.08);
        }
        .admin-period-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .admin-period-pill {
          border: 1px solid var(--slate-200);
          background: var(--slate-50);
          color: var(--slate-700);
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 0.77rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.16s ease;
          font-family: inherit;
        }
        .admin-period-pill:hover {
          border-color: var(--brand);
          color: var(--brand);
        }
        .admin-period-pill.active {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #ffffff;
          border-color: transparent;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.22);
        }
        .admin-date-range-inputs {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .admin-date-range-select {
          padding: 6px 10px;
          border-radius: 10px;
          border: 1px solid var(--slate-300);
          background: var(--slate-50);
          color: var(--slate-900);
          font-size: 0.79rem;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
        }
        html[data-theme="dark"] .admin-date-filter-bar {
          background: #162032;
          border-color: #334155;
        }
        html[data-theme="dark"] .admin-period-pill {
          background: rgba(30, 41, 59, 0.85);
          border-color: #334155;
          color: #cbd5e1;
        }
        html[data-theme="dark"] .admin-period-pill.active {
          background: linear-gradient(135deg, #ff385c 0%, #e11d48 100%);
          color: #ffffff;
        }
        html[data-theme="dark"] .admin-date-range-select {
          background: #0f172a;
          border-color: #334155;
          color: #f8fafc;
        }
        /* ÜST CANLI BİLDİRİM & YENİ GÜNCELLEME ŞERİDİ */
        @keyframes adminLivePulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255, 56, 92, 0.55); transform: scale(1); }
          50% { box-shadow: 0 0 0 7px rgba(255, 56, 92, 0); transform: scale(1.12); }
        }
        .admin-top-alerts-banner {
          margin-bottom: 18px;
          border-radius: 16px;
          padding: 14px 16px;
          background: linear-gradient(135deg, rgba(255, 56, 92, 0.08) 0%, rgba(245, 158, 11, 0.09) 55%, rgba(99, 102, 241, 0.07) 100%);
          border: 1.5px solid rgba(255, 56, 92, 0.34);
          box-shadow: 0 12px 28px -12px rgba(225, 29, 72, 0.22);
        }
        .admin-top-alerts-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 10px;
        }
        .admin-live-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #ff385c;
          display: inline-block;
          animation: adminLivePulse 1.7s infinite;
        }
        .admin-top-alerts-list {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }
        .admin-top-alert-chip {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 13px;
          border-radius: 12px;
          background: #ffffff;
          border: 1px solid rgba(226, 232, 240, 0.95);
          box-shadow: 0 4px 12px -4px rgba(15, 23, 42, 0.08);
          cursor: pointer;
          transition: all 0.18s ease;
          text-align: left;
          font-family: inherit;
          max-width: 100%;
        }
        .admin-top-alert-chip:hover {
          transform: translateY(-2px);
          border-color: var(--brand);
          box-shadow: 0 10px 20px -8px rgba(255, 56, 92, 0.25);
        }
        .admin-top-alert-chip.urgent {
          border-color: rgba(255, 56, 92, 0.45);
          background: linear-gradient(135deg, #fff1f2 0%, #ffffff 100%);
        }
        .admin-top-alert-chip.warn {
          border-color: rgba(245, 158, 11, 0.45);
          background: linear-gradient(135deg, #fffbeb 0%, #ffffff 100%);
        }
        .admin-top-alert-chip.fresh {
          border-color: rgba(99, 102, 241, 0.42);
          background: linear-gradient(135deg, #eef2ff 0%, #ffffff 100%);
        }
        .admin-nav-alert-pill {
          background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%);
          color: #ffffff;
          font-size: 0.65rem;
          font-weight: 800;
          padding: 1px 6px;
          border-radius: 999px;
          line-height: 1.35;
          animation: adminLivePulse 2.1s infinite;
        }
        .admin-bell-wrap {
          position: relative;
          display: inline-flex;
          align-items: center;
        }
        .admin-bell-btn {
          position: relative;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.08);
          color: #ffffff;
          font-size: 1rem;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }
        .admin-bell-btn:hover {
          background: rgba(255, 255, 255, 0.18);
          border-color: rgba(255, 255, 255, 0.35);
        }
        .admin-bell-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          min-width: 19px;
          height: 19px;
          padding: 0 5px;
          border-radius: 999px;
          background: linear-gradient(135deg, #ff385c 0%, #e11d48 100%);
          color: #ffffff;
          font-size: 0.66rem;
          font-weight: 800;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #0f172a;
          animation: adminLivePulse 1.8s infinite;
        }
        .admin-bell-dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: min(370px, 90vw);
          background: #ffffff;
          border: 1px solid var(--slate-200);
          border-radius: 16px;
          box-shadow: 0 22px 48px -12px rgba(15, 23, 42, 0.28);
          z-index: 1500;
          overflow: hidden;
          white-space: normal;
        }
        html[data-theme="dark"] .admin-top-alerts-banner {
          background: linear-gradient(135deg, rgba(255, 56, 92, 0.16) 0%, rgba(245, 158, 11, 0.14) 55%, rgba(99, 102, 241, 0.15) 100%);
          border-color: rgba(255, 77, 109, 0.45);
        }
        html[data-theme="dark"] .admin-top-alert-chip,
        html[data-theme="dark"] .admin-top-alert-chip.urgent,
        html[data-theme="dark"] .admin-top-alert-chip.warn,
        html[data-theme="dark"] .admin-top-alert-chip.fresh {
          background: #162032;
          border-color: #334155;
          color: #f8fafc;
        }
        html[data-theme="dark"] .admin-bell-dropdown {
          background: #162032;
          border-color: #334155;
          color: #f8fafc;
        }
        .admin-metric-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .admin-metric-pill {
          border: 1px solid var(--slate-200);
          background: var(--slate-50);
          color: var(--slate-700);
          padding: 7px 14px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          transition: all 0.18s ease;
          font-family: inherit;
        }
        .admin-metric-pill:hover {
          border-color: var(--slate-400);
          transform: translateY(-1px);
        }
        .admin-metric-pill.active {
          color: #ffffff;
          border-color: transparent;
          box-shadow: 0 6px 16px -4px rgba(15, 23, 42, 0.28);
        }
        .admin-detail-svg-wrap {
          width: 100%;
          overflow-x: auto;
          background: var(--slate-50);
          border: 1px solid var(--slate-200);
          border-radius: 16px;
          padding: 16px 14px 10px;
        }
        .admin-svg-bar-group {
          cursor: pointer;
          transition: opacity 0.18s ease;
        }
        .admin-svg-bar-group:hover {
          opacity: 0.92;
        }
        .admin-month-spotlight {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 12px;
          margin-top: 16px;
          padding: 14px 16px;
          border-radius: 14px;
          background: linear-gradient(135deg, rgba(255, 56, 92, 0.06) 0%, rgba(99, 102, 241, 0.06) 100%);
          border: 1px solid rgba(255, 56, 92, 0.2);
        }
        .admin-spotlight-cell {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }
        .admin-spotlight-label {
          font-size: 0.69rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: var(--slate-500);
        }
        .admin-spotlight-val {
          font-size: 0.98rem;
          font-weight: 800;
          color: var(--slate-900);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .admin-detail-two-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 22px;
        }
        .admin-ledger-row {
          cursor: pointer;
          transition: background 0.16s ease;
        }
        .admin-ledger-row-selected {
          background: rgba(255, 56, 92, 0.08) !important;
        }
        .admin-ledger-row-selected td:first-child {
          box-shadow: inset 4px 0 0 #ff385c;
        }
        #adminRoot .btn:disabled,
        #adminRoot .btn[disabled] {
          opacity: 0.4 !important;
          cursor: not-allowed !important;
          pointer-events: none;
          filter: grayscale(0.4);
          box-shadow: none !important;
          transform: none !important;
        }
        html[data-theme="dark"] .admin-bar-chart-area,
        html[data-theme="dark"] .admin-donut-split,
        html[data-theme="dark"] .admin-detail-svg-wrap {
          background: rgba(15, 23, 42, 0.7);
          border-color: #334155;
        }
        html[data-theme="dark"] .admin-metric-pill {
          background: rgba(30, 41, 59, 0.85);
          border-color: #334155;
          color: #cbd5e1;
        }
        html[data-theme="dark"] .admin-month-spotlight {
          background: linear-gradient(135deg, rgba(255, 56, 92, 0.14) 0%, rgba(99, 102, 241, 0.14) 100%);
          border-color: rgba(255, 56, 92, 0.35);
        }
        html[data-theme="dark"] .admin-ledger-row-selected {
          background: rgba(255, 56, 92, 0.16) !important;
        }
        html[data-theme="dark"] .admin-mini-progress-track {
          background: #334155;
        }
        @media (max-width: 1100px) {
          .admin-month-spotlight {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        @media (max-width: 1024px) {
          .admin-charts-grid,
          .admin-detail-two-col {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .admin-month-spotlight {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .admin-donut-split {
            grid-template-columns: 1fr;
            justify-items: center;
          }
          .admin-bar-chart-area {
            gap: 6px;
            padding: 12px 8px;
          }
        }
        @media print {
          .main-header, .site-footer, .no-print {
            display: none !important;
          }
          .panel-card, .stat-card {
            box-shadow: none !important;
            break-inside: avoid;
          }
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

  normalizeSection(raw) {
    const valid = ['finance', 'finance-detail', 'users', 'listings', 'reservations', 'reviews'];
    if (valid.includes(raw)) return raw;
    return 'finance';
  },

  setSection(sec, fromHistory = false) {
    this.closeMobileNav();
    const safeSec = this.normalizeSection(sec);
    this.state.activeSection = safeSec;
    if (!fromHistory && typeof window !== 'undefined' && window.history) {
      const targetHash = `#${safeSec}`;
      try {
        if (window.location.hash !== targetHash) {
          window.history.pushState({ section: safeSec }, '', targetHash);
        }
      } catch (_) {}
    }
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  getNormalizedMonthlySeries(d) {
    const raw = (d && Array.isArray(d.monthlyAnalytics)) ? d.monthlyAnalytics : [];
    const monthNamesMap = {
      Oca: '01', Şub: '02', Mar: '03', Nis: '04', May: '05', Haz: '06',
      Tem: '07', Ağu: '08', Eyl: '09', Eki: '10', Kas: '11', Ara: '12'
    };
    return raw.map((m, idx) => {
      let ym = m.ym;
      if (!ym && m.month) {
        const parts = String(m.month).trim().split(/\s+/);
        const mm = monthNamesMap[parts[0]] || String((idx % 12) + 1).padStart(2, '0');
        const yy = parts[1] || '2026';
        ym = `${yy}-${mm}`;
      }
      if (!ym) ym = `2026-${String((idx % 12) + 1).padStart(2, '0')}`;
      const year = Number(m.year || ym.slice(0, 4) || 2026);
      return {
        ...m,
        ym,
        year,
        globalIdx: idx
      };
    });
  },

  getFilteredMonthlySeries(d) {
    const all = this.getNormalizedMonthlySeries(d);
    if (!all.length) {
      return { all: [], filtered: [], fromYm: '', toYm: '', rangeLabel: 'Veri Yok', years: [] };
    }
    const years = Array.from(new Set(all.map(m => m.year))).sort((a, b) => b - a);
    const preset = this.state.financeDatePreset || '6m';
    let filtered = all;

    if (preset === '3m') {
      filtered = all.slice(-3);
    } else if (preset === '6m') {
      filtered = all.slice(-6);
    } else if (preset === '12m') {
      filtered = all.slice(-12);
    } else if (preset === 'all') {
      filtered = all.slice();
    } else if (/^y\d{4}$/.test(preset)) {
      const targetYear = Number(preset.slice(1));
      const yrRows = all.filter(m => m.year === targetYear);
      filtered = yrRows.length ? yrRows : all.slice(-6);
    } else if (preset === 'custom') {
      const fYm = this.state.financeDateFrom || all[0].ym;
      const tYm = this.state.financeDateTo || all[all.length - 1].ym;
      const lo = fYm <= tYm ? fYm : tYm;
      const hi = fYm <= tYm ? tYm : fYm;
      const customRows = all.filter(m => m.ym >= lo && m.ym <= hi);
      filtered = customRows.length ? customRows : all.slice(-6);
    } else {
      filtered = all.slice(-6);
    }

    const first = filtered[0];
    const last = filtered[filtered.length - 1];
    const rangeLabel = first && last
      ? (first.ym === last.ym ? first.month : `${first.month} – ${last.month}`)
      : '';

    return {
      all,
      filtered,
      fromYm: first ? first.ym : '',
      toYm: last ? last.ym : '',
      rangeLabel,
      years
    };
  },

  setFinanceDatePreset(preset) {
    const allowed = ['3m', '6m', '12m', 'all'];
    if (!allowed.includes(preset) && !/^y\d{4}$/.test(preset)) return;
    this.state.financeDatePreset = preset;
    const { fromYm, toYm, filtered } = this.getFilteredMonthlySeries(this.state.adminData);
    this.state.financeDateFrom = fromYm;
    this.state.financeDateTo = toYm;
    if (filtered.length && !filtered.some(m => m.ym === this.state.financeDetailSelectedYm)) {
      this.state.financeDetailSelectedYm = filtered[filtered.length - 1].ym;
    }
    this.render();
  },

  setFinanceCustomRange(bound, ym) {
    const all = this.getNormalizedMonthlySeries(this.state.adminData);
    if (!all.length || !ym) return;
    const cur = this.getFilteredMonthlySeries(this.state.adminData);
    let nextFrom = bound === 'from' ? ym : (this.state.financeDateFrom || cur.fromYm || all[0].ym);
    let nextTo = bound === 'to' ? ym : (this.state.financeDateTo || cur.toYm || all[all.length - 1].ym);
    if (nextFrom > nextTo) {
      if (bound === 'from') nextTo = nextFrom;
      else nextFrom = nextTo;
    }
    this.state.financeDatePreset = 'custom';
    this.state.financeDateFrom = nextFrom;
    this.state.financeDateTo = nextTo;
    const updated = this.getFilteredMonthlySeries(this.state.adminData);
    if (updated.filtered.length && !updated.filtered.some(m => m.ym === this.state.financeDetailSelectedYm)) {
      this.state.financeDetailSelectedYm = updated.filtered[updated.filtered.length - 1].ym;
    }
    this.render();
  },

  resetFinanceDateRange() {
    this.state.financeDatePreset = '6m';
    this.state.financeDateFrom = '';
    this.state.financeDateTo = '';
    const updated = this.getFilteredMonthlySeries(this.state.adminData);
    if (updated.filtered.length) {
      this.state.financeDetailSelectedYm = updated.filtered[updated.filtered.length - 1].ym;
    }
    this.render();
  },

  openFinanceDetailView(monthYm = null) {
    const { all, filtered } = this.getFilteredMonthlySeries(this.state.adminData);
    if (monthYm && typeof monthYm === 'string' && all.some(m => m.ym === monthYm)) {
      this.state.financeDetailSelectedYm = monthYm;
    } else if (monthYm !== null && monthYm !== undefined && Number.isFinite(Number(monthYm)) && filtered[Number(monthYm)]) {
      this.state.financeDetailSelectedYm = filtered[Number(monthYm)].ym;
    } else if (!this.state.financeDetailSelectedYm || !filtered.some(m => m.ym === this.state.financeDetailSelectedYm)) {
      this.state.financeDetailSelectedYm = filtered.length ? filtered[filtered.length - 1].ym : null;
    }
    this.setSection('finance-detail');
  },

  setFinanceDetailMetric(metric) {
    const allowed = ['revenue', 'commission', 'reservations', 'newUsers'];
    if (!allowed.includes(metric)) return;
    this.state.financeDetailMetric = metric;
    this.render();
  },

  selectFinanceDetailMonth(ymOrIdx) {
    const { filtered } = this.getFilteredMonthlySeries(this.state.adminData);
    if (typeof ymOrIdx === 'string' && filtered.some(m => m.ym === ymOrIdx)) {
      this.state.financeDetailSelectedYm = ymOrIdx;
      this.render();
      return;
    }
    const n = Number(ymOrIdx);
    if (Number.isFinite(n) && n >= 0 && n < filtered.length) {
      this.state.financeDetailSelectedYm = filtered[n].ym;
      this.render();
    }
  },

  async init() {
    if (typeof window !== 'undefined') {
      const h = String(window.location.hash || '').replace(/^#+/, '').trim();
      this.state.activeSection = this.normalizeSection(h);
      if (!this._popstateBound) {
        this._popstateBound = true;
        window.addEventListener('popstate', (e) => {
          const sec = (e.state && e.state.section)
            ? e.state.section
            : (String(window.location.hash || '').replace(/^#+/, '').trim() || 'finance');
          this.setSection(this.normalizeSection(sec), true);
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
        document.addEventListener('click', (e) => {
          if (this.bellDropdownOpen && !e.target.closest('.admin-bell-wrap')) {
            this.bellDropdownOpen = false;
            this.render();
          }
        });
        setInterval(() => {
          if (document.visibilityState !== 'visible') return;
          if (!this.state.user || this.state.user.role !== 'admin') return;
          const modal = document.getElementById('modalContainer');
          if (modal && modal.innerHTML.trim() !== '') return;
          const activeTag = document.activeElement ? document.activeElement.tagName : '';
          if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;
          this.syncFromExternalChange();
        }, 15000);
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
    this.ensureAdminSeenSnapshot(res);
  },

  ADMIN_SEEN_KEY: 'staynova_admin_seen_snapshot_v1',
  bellDropdownOpen: false,

  readAdminSeenSnapshot() {
    try {
      const raw = localStorage.getItem(this.ADMIN_SEEN_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  },

  saveAdminSeenSnapshot(d) {
    if (!d) return;
    const listings = d.listings || [];
    const reservations = d.reservations || [];
    const reviews = d.reviews || [];
    const users = d.users || [];
    const snap = {
      seenAt: new Date().toISOString(),
      listingIds: listings.map(l => Number(l.id)),
      listingUpdates: Object.fromEntries(listings.map(l => [Number(l.id), String(l.updatedAt || l.createdAt || '')])),
      reservationIds: reservations.map(r => Number(r.id)),
      reviewIds: reviews.map(rv => Number(rv.id)),
      userIds: users.map(u => Number(u.id))
    };
    try {
      localStorage.setItem(this.ADMIN_SEEN_KEY, JSON.stringify(snap));
    } catch (_) {}
    return snap;
  },

  ensureAdminSeenSnapshot(d) {
    if (!d) return;
    if (!this.readAdminSeenSnapshot()) {
      this.saveAdminSeenSnapshot(d);
    }
  },

  computeAdminLiveAlerts(d) {
    if (!d) {
      return { pendingListings: [], flaggedReviews: [], pendingReservations: [], newEvents: [], totalAttentionCount: 0 };
    }
    const listings = d.listings || [];
    const reservations = d.reservations || [];
    const reviews = d.reviews || [];
    const users = d.users || [];

    const pendingListings = listings
      .filter(l => l.status === 'pending_approval')
      .slice()
      .sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')) || Number(b.id || 0) - Number(a.id || 0));

    const flaggedReviews = reviews.filter(rv => rv.status === 'flagged');
    const pendingReservations = reservations.filter(r => ['pending', 'disputed'].includes(r.status));

    const snap = this.readAdminSeenSnapshot();
    const newEvents = [];
    if (snap) {
      const seenListings = new Set(snap.listingIds || []);
      const seenListingUpdates = snap.listingUpdates || {};
      const seenRes = new Set(snap.reservationIds || []);
      const seenRevs = new Set(snap.reviewIds || []);
      const seenUsers = new Set(snap.userIds || []);

      listings.forEach(l => {
        const lid = Number(l.id);
        const stamp = String(l.updatedAt || l.createdAt || '');
        if (!seenListings.has(lid)) {
          newEvents.push({
            id: `new_l_${lid}`,
            type: 'new_listing',
            icon: '🆕',
            badge: 'YENİ İLAN',
            title: l.title || `İlan #${lid}`,
            sub: `${(l.host && l.host.name) || l.hostName || 'Ev Sahibi'} · ${l.city || ''}`,
            targetTab: 'listings',
            filterField: 'status',
            filterVal: l.status === 'pending_approval' ? 'pending_approval' : 'all',
            ts: stamp
          });
        } else if (l.updatedAt && seenListingUpdates[lid] && String(l.updatedAt) !== String(seenListingUpdates[lid])) {
          newEvents.push({
            id: `upd_l_${lid}`,
            type: 'updated_listing',
            icon: '✏️',
            badge: 'İLAN GÜNCELLENDİ',
            title: l.title || `İlan #${lid}`,
            sub: `${(l.host && l.host.name) || l.hostName || 'Ev Sahibi'} tarafından güncellendi`,
            targetTab: 'listings',
            filterField: 'status',
            filterVal: l.status === 'pending_approval' ? 'pending_approval' : 'all',
            ts: stamp
          });
        }
      });

      reservations.forEach(r => {
        if (!seenRes.has(Number(r.id))) {
          newEvents.push({
            id: `new_r_${r.id}`,
            type: 'new_reservation',
            icon: '📅',
            badge: 'YENİ REZERVASYON',
            title: `${r.reservationCode || `#${r.id}`} · ${r.listingTitle || 'Mülk'}`,
            sub: `${r.guestName || 'Misafir'} · ${app.formatPrice(r.totalPrice || 0)}`,
            targetTab: 'reservations',
            filterField: 'status',
            filterVal: 'all',
            ts: String(r.createdAt || '')
          });
        }
      });

      reviews.forEach(rv => {
        if (!seenRevs.has(Number(rv.id))) {
          newEvents.push({
            id: `new_rv_${rv.id}`,
            type: 'new_review',
            icon: '⭐',
            badge: 'YENİ YORUM',
            title: `${rv.listingTitle || 'İlan'} (★ ${Number(rv.overallRating || 5).toFixed(1)})`,
            sub: `${rv.guestName || 'Misafir'} yeni değerlendirme paylaştı`,
            targetTab: 'reviews',
            filterField: 'status',
            filterVal: 'all',
            ts: String(rv.createdAt || '')
          });
        }
      });

      users.forEach(u => {
        if (!seenUsers.has(Number(u.id))) {
          newEvents.push({
            id: `new_u_${u.id}`,
            type: 'new_user',
            icon: '👤',
            badge: 'YENİ ÜYE',
            title: u.name || u.email || `Üye #${u.id}`,
            sub: `${u.email || ''} sisteme kayıt oldu`,
            targetTab: 'users',
            filterField: 'status',
            filterVal: 'all',
            ts: String(u.createdAt || '')
          });
        }
      });

      newEvents.sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
    }

    const totalAttentionCount = pendingListings.length + flaggedReviews.length + pendingReservations.length + newEvents.length;
    return { pendingListings, flaggedReviews, pendingReservations, newEvents, totalAttentionCount };
  },

  jumpToAdminFilter(tabKey, field = null, value = null) {
    this.bellDropdownOpen = false;
    if (this.filters[tabKey] && field) {
      this.filters[tabKey][field] = value;
      this.filters[tabKey].page = 1;
    }
    this.setSection(tabKey);
  },

  markAdminUpdatesSeen(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (this.state.adminData) {
      this.saveAdminSeenSnapshot(this.state.adminData);
    }
    this.bellDropdownOpen = false;
    this.render();
    app.toast('Yeni güncellemeler okundu olarak işaretlendi.', 'info');
  },

  toggleAdminBellDropdown(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    this.bellDropdownOpen = !this.bellDropdownOpen;
    this.render();
  },

  renderTopAlertsBanner(d) {
    const alerts = this.computeAdminLiveAlerts(d);
    if (alerts.totalAttentionCount === 0) return '';

    const latestPending = alerts.pendingListings[0];
    return `
      <div class="admin-top-alerts-banner no-print" id="adminTopAlertsBanner" role="region" aria-label="Canlı Yönetim Bildirimleri">
        <div class="admin-top-alerts-head">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="admin-live-dot" aria-hidden="true"></span>
            <strong style="font-size:0.9rem;color:var(--slate-900);">🔔 Canlı Yönetim Bildirimleri & Yeni Güncellemeler</strong>
            <span class="status-pill flagged" style="font-size:0.7rem;padding:2px 9px;">
              ${alerts.totalAttentionCount} Aktif Bildirim
            </span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            ${alerts.newEvents.length > 0 ? `
              <button type="button" class="btn btn-outline btn-sm" style="font-size:0.73rem;padding:4px 10px;" onclick="adminApp.markAdminUpdatesSeen(event)">
                ✓ Yeni Güncellemeleri Okundu İşaretle
              </button>
            ` : ''}
            <button type="button" class="btn btn-outline btn-sm" style="font-size:0.73rem;padding:4px 10px;" onclick="adminApp.syncFromExternalChange(true)">
              🔄 Yenile
            </button>
          </div>
        </div>

        <div class="admin-top-alerts-list">
          ${alerts.pendingListings.length > 0 ? `
            <button type="button" class="admin-top-alert-chip urgent" onclick="adminApp.jumpToAdminFilter('listings', 'status', 'pending_approval')">
              <span style="font-size:1.25rem;flex-shrink:0;">🏠</span>
              <div style="min-width:0;">
                <div style="font-size:0.8rem;font-weight:800;color:#be123c;">
                  ${alerts.pendingListings.length} Yeni / Güncellenen İlan Onay Bekliyor
                </div>
                <div style="font-size:0.73rem;color:var(--slate-600);max-width:300px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                  Son: <strong>${app.escapeHtml(latestPending.title)}</strong>${alerts.pendingListings.length > 1 ? ` ve +${alerts.pendingListings.length - 1} ilan` : ''}
                </div>
              </div>
              <span style="font-size:0.74rem;font-weight:800;color:#e11d48;white-space:nowrap;">Hemen İncele →</span>
            </button>
          ` : ''}

          ${alerts.flaggedReviews.length > 0 ? `
            <button type="button" class="admin-top-alert-chip urgent" onclick="adminApp.jumpToAdminFilter('reviews', 'status', 'flagged')">
              <span style="font-size:1.2rem;flex-shrink:0;">🚩</span>
              <div>
                <div style="font-size:0.8rem;font-weight:800;color:#be123c;">${alerts.flaggedReviews.length} Şikayetli Yorum</div>
                <div style="font-size:0.72rem;color:var(--slate-600);">Moderasyon & kalite ihtarı bekliyor</div>
              </div>
              <span style="font-size:0.74rem;font-weight:800;color:#e11d48;white-space:nowrap;">İncele →</span>
            </button>
          ` : ''}

          ${alerts.pendingReservations.length > 0 ? `
            <button type="button" class="admin-top-alert-chip warn" onclick="adminApp.jumpToAdminFilter('reservations', 'status', 'pending')">
              <span style="font-size:1.2rem;flex-shrink:0;">⏳</span>
              <div>
                <div style="font-size:0.8rem;font-weight:800;color:#b45309;">${alerts.pendingReservations.length} Bekleyen / Anlaşmazlıklı Rezervasyon</div>
                <div style="font-size:0.72rem;color:var(--slate-600);">Yönetici kontrolü bekliyor</div>
              </div>
              <span style="font-size:0.74rem;font-weight:800;color:#d97706;white-space:nowrap;">Gör →</span>
            </button>
          ` : ''}

          ${alerts.newEvents.slice(0, 4).map(ev => `
            <button type="button" class="admin-top-alert-chip fresh" onclick="adminApp.jumpToAdminFilter('${ev.targetTab}', '${ev.filterField}', '${ev.filterVal}')">
              <span style="font-size:1.15rem;flex-shrink:0;">${ev.icon}</span>
              <div style="min-width:0;">
                <div style="font-size:0.72rem;font-weight:800;color:#4f46e5;">${ev.badge}</div>
                <div style="font-size:0.78rem;font-weight:700;color:var(--slate-800);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${app.escapeHtml(ev.title)}</div>
                <div style="font-size:0.7rem;color:var(--slate-500);max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${app.escapeHtml(ev.sub)}</div>
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  },

  async syncFromExternalChange(manual = false) {
    if (!this.state.user || this.state.user.role !== 'admin') return;
    if (this._isSyncing) return;
    this._isSyncing = true;
    const prevAlerts = this.computeAdminLiveAlerts(this.state.adminData);
    try {
      await this.loadDashboard();
      const nextAlerts = this.computeAdminLiveAlerts(this.state.adminData);
      this.render();
      if (!manual && nextAlerts.newEvents.length > prevAlerts.newEvents.length) {
        const newest = nextAlerts.newEvents[0];
        if (newest) {
          app.toast(`🔔 ${newest.badge}: ${newest.title}`, 'info');
        }
      } else if (manual) {
        app.toast('Yönetim verileri güncellendi.', 'success');
      }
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
    const map = { guest: 'MİSAFİR', host: 'EV SAHİBİ', admin: 'YÖNETİCİ' };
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
      pending_approval: 'ONAY BEKLİYOR',
      rejected: 'REDDEDİLDİ',
      paused: 'PASİF'
    };
    return map[status] || (status ? status.toUpperCase() : '');
  },

  formatReservationStatus(status) {
    const map = {
      confirmed: '✓ ONAYLANDI',
      pending: '⏳ BEKLİYOR',
      completed: '🏁 TAMAMLANDI',
      cancelled: '✕ İPTAL / İADE',
      disputed: '⚠️ ANLAŞMAZLIK'
    };
    return map[status] || (status ? status.toUpperCase() : '');
  },

  renderPaginationBar(tabKey, currentPage, totalPages, startIdx, endIdx, totalItems, itemLabel = 'kayıt') {
    if (totalPages <= 1) return '';
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const lo = Math.max(2, currentPage - 1);
      const hi = Math.min(totalPages - 1, currentPage + 1);
      for (let i = lo; i <= hi; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }

    return `
      <nav class="explore-pagination-wrap" style="margin-top:18px;padding:14px 16px;" aria-label="Sayfalama">
        <div class="explore-pagination-info">
          <strong>${startIdx + 1}–${endIdx}</strong> arası gösteriliyor · Toplam <strong>${totalItems}</strong> ${itemLabel} (Sayfa <strong>${currentPage}</strong> / ${totalPages})
        </div>
        <div class="explore-pagination-controls">
          <button type="button" class="pagination-btn pagination-nav-btn" ${currentPage <= 1 ? 'disabled' : ''} onclick="adminApp.setAdminPage('${tabKey}', ${currentPage - 1})">
            <span>‹</span><span class="pagination-nav-text">Önceki</span>
          </button>
          <div class="pagination-pages-group">
            ${pages.map(p => p === '...'
              ? `<span class="pagination-ellipsis">…</span>`
              : `<button type="button" class="pagination-btn ${p === currentPage ? 'active' : ''}" onclick="adminApp.setAdminPage('${tabKey}', ${p})">${p}</button>`
            ).join('')}
          </div>
          <button type="button" class="pagination-btn pagination-nav-btn" ${currentPage >= totalPages ? 'disabled' : ''} onclick="adminApp.setAdminPage('${tabKey}', ${currentPage + 1})">
            <span class="pagination-nav-text">Sonraki</span><span>›</span>
          </button>
        </div>
      </nav>
    `;
  },

  computeUserFinancialSummaries(d) {
    const users = d.users || [];
    const listings = d.listings || [];
    const reservations = d.reservations || [];

    return users.map(u => {
      const uid = Number(u.id);
      const userListings = listings.filter(l => Number(l.hostId) === uid);
      const hostRes = reservations.filter(r => Number(r.hostId) === uid);
      const guestRes = reservations.filter(r => Number(r.guestId) === uid);

      const activeHostRes = hostRes.filter(r => r.status !== 'cancelled');
      const activeGuestRes = guestRes.filter(r => r.status !== 'cancelled');

      const hostGross = activeHostRes.reduce((s, r) => s + Number(r.totalPrice || 0), 0);
      const hostNet = activeHostRes.reduce((s, r) => s + Number(r.hostNetPayout || 0), 0);
      const hostCommission = Math.max(0, hostGross - hostNet);
      const guestSpent = activeGuestRes.reduce((s, r) => s + Number(r.totalPrice || 0), 0);
      const guestRefunded = guestRes.reduce((s, r) => s + Number(r.refundAmount || (r.payment && r.payment.refundedAmount) || 0), 0);
      const hostRefunded = hostRes.reduce((s, r) => s + Number(r.refundAmount || (r.payment && r.payment.refundedAmount) || 0), 0);
      const totalVolume = hostGross + guestSpent;
      const totalTxCount = hostRes.length + guestRes.length;

      return {
        user: u,
        listingCount: userListings.length,
        activeListingCount: userListings.filter(l => l.status === 'active').length,
        hostResCount: hostRes.length,
        guestResCount: guestRes.length,
        totalTxCount,
        hostGross,
        hostNet,
        hostCommission,
        guestSpent,
        guestRefunded,
        hostRefunded,
        totalVolume,
        listings: userListings,
        hostReservations: hostRes,
        guestReservations: guestRes
      };
    });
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
    const sec = this.normalizeSection(this.state.activeSection);
    this.state.activeSection = sec;
    const liveAlerts = this.computeAdminLiveAlerts(d);

    if (navLinks) {
      const pendingListingsCount = liveAlerts.pendingListings.length;
      const navItems = [
        { id: 'finance', label: '📊 Hesap & Ciro', badge: null, alertText: null },
        { id: 'users', label: '👥 Kullanıcılar', badge: s ? s.totalUsers : null, alertText: null },
        { id: 'listings', label: '🏠 İlan Moderasyonu', badge: d && d.listings ? d.listings.length : null, alertText: pendingListingsCount > 0 ? `+${pendingListingsCount} Onay` : null },
        { id: 'reservations', label: '📅 Rezervasyonlar', badge: d && d.reservations ? d.reservations.length : null, alertText: liveAlerts.pendingReservations.length > 0 ? `+${liveAlerts.pendingReservations.length}` : null },
        { id: 'reviews', label: '🚩 Yorumlar', badge: s ? s.flaggedReviewsCount : null, alertText: null }
      ];
      navLinks.innerHTML = navItems.map(item => {
        const isActive = sec === item.id || (item.id === 'finance' && sec === 'finance-detail');
        return `
        <button type="button" class="admin-nav-tab ${isActive ? 'active' : ''}" onclick="adminApp.setSection('${item.id}')">
          <span>${item.label}</span>
          ${item.badge !== null && item.badge !== undefined ? `<span class="admin-nav-badge">${item.badge}</span>` : ''}
          ${item.alertText ? `<span class="admin-nav-alert-pill">${item.alertText}</span>` : ''}
        </button>
      `;
      }).join('');
      navLinks.classList.toggle('mobile-open', Boolean(this.mobileNavOpen));
    }

    if (headerRight) {
      const cleanName = String(this.state.user.name || '').replace(/\s*\(.*?\)\s*/g, '').trim() || this.state.user.name;
      const isOpen = Boolean(this.mobileNavOpen);
      const bellCount = liveAlerts.totalAttentionCount;
      headerRight.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;white-space:nowrap;flex-shrink:0;">
          <div class="admin-bell-wrap">
            <button type="button" class="admin-bell-btn" onclick="adminApp.toggleAdminBellDropdown(event)" title="Canlı Bildirimler ve Güncellemeler">
              <span>🔔</span>
              ${bellCount > 0 ? `<span class="admin-bell-badge">${bellCount > 99 ? '99+' : bellCount}</span>` : ''}
            </button>
            ${this.bellDropdownOpen ? `
              <div class="admin-bell-dropdown" onclick="event.stopPropagation()">
                <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid var(--slate-200);">
                  <strong style="font-size:0.86rem;">🔔 Bildirim Merkezi (${bellCount})</strong>
                  ${liveAlerts.newEvents.length > 0 ? `<button type="button" class="btn btn-outline btn-sm" style="font-size:0.7rem;padding:3px 8px;" onclick="adminApp.markAdminUpdatesSeen(event)">✓ Okundu</button>` : ''}
                </div>
                <div style="max-height:320px;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px;">
                  ${bellCount === 0 ? `
                    <div style="text-align:center;padding:22px 10px;font-size:0.82rem;color:var(--slate-500);">
                      ✓ Şu an bekleyen işlem veya yeni güncelleme yok.
                    </div>
                  ` : `
                    ${liveAlerts.pendingListings.map(l => `
                      <button type="button" class="admin-top-alert-chip urgent" style="width:100%;" onclick="adminApp.jumpToAdminFilter('listings', 'status', 'pending_approval')">
                        <span>🏠</span>
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:0.74rem;font-weight:800;color:#be123c;">ONAY BEKLEYEN İLAN</div>
                          <div style="font-size:0.8rem;font-weight:700;color:var(--slate-900);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${app.escapeHtml(l.title)}</div>
                        </div>
                      </button>
                    `).join('')}
                    ${liveAlerts.flaggedReviews.map(rv => `
                      <button type="button" class="admin-top-alert-chip urgent" style="width:100%;" onclick="adminApp.jumpToAdminFilter('reviews', 'status', 'flagged')">
                        <span>🚩</span>
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:0.74rem;font-weight:800;color:#be123c;">ŞİKAYETLİ YORUM</div>
                          <div style="font-size:0.8rem;font-weight:700;color:var(--slate-900);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${app.escapeHtml(rv.listingTitle)}</div>
                        </div>
                      </button>
                    `).join('')}
                    ${liveAlerts.newEvents.slice(0, 6).map(ev => `
                      <button type="button" class="admin-top-alert-chip fresh" style="width:100%;" onclick="adminApp.jumpToAdminFilter('${ev.targetTab}', '${ev.filterField}', '${ev.filterVal}')">
                        <span>${ev.icon}</span>
                        <div style="min-width:0;flex:1;">
                          <div style="font-size:0.72rem;font-weight:800;color:#4f46e5;">${ev.badge}</div>
                          <div style="font-size:0.8rem;font-weight:700;color:var(--slate-900);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${app.escapeHtml(ev.title)}</div>
                        </div>
                      </button>
                    `).join('')}
                  `}
                </div>
              </div>
            ` : ''}
          </div>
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
    const sec = this.normalizeSection(this.state.activeSection);
    const topBanner = this.renderTopAlertsBanner(d);
    if (sec === 'finance') return topBanner + this.renderFinanceAndAccountsTab(d);
    if (sec === 'finance-detail') return topBanner + this.renderFinanceDetailView(d);
    if (sec === 'users') return topBanner + this.renderUsersTab(d);
    if (sec === 'listings') return topBanner + this.renderListingsTab(d);
    if (sec === 'reservations') return topBanner + this.renderReservationsTab(d);
    if (sec === 'reviews') return topBanner + this.renderReviewsTab(d);
    return topBanner + this.renderFinanceAndAccountsTab(d);
  },

  // ============================================================================
  // SEKME 1: 📊 HESAP & CİRO ANALİTİĞİ (Grafikler + Kullanıcı Bazlı Hesap Dökümü)
  // ============================================================================
  renderFinanceAndAccountsTab(d) {
    const s = d.stats || {};
    const reservations = d.reservations || [];
    const listings = d.listings || [];
    const seriesInfo = this.getFilteredMonthlySeries(d);
    const monthly = seriesInfo.filtered;
    const maxRev = Math.max(...monthly.map(m => Number(m.revenue || 0)), 1);

    // Finans özet metrikleri
    const nonCancelledRes = reservations.filter(r => r.status !== 'cancelled');
    const totalHostNet = nonCancelledRes.reduce((sum, r) => sum + Number(r.hostNetPayout || 0), 0);
    const totalRefunded = reservations.reduce((sum, r) => sum + Number(r.refundAmount || (r.payment && r.payment.refundedAmount) || 0), 0);

    // SVG Donut: Rezervasyon durum dağılımı
    const stCounts = {
      confirmed: reservations.filter(r => r.status === 'confirmed').length,
      completed: reservations.filter(r => r.status === 'completed').length,
      pending: reservations.filter(r => r.status === 'pending').length,
      cancelled: reservations.filter(r => r.status === 'cancelled' || r.status === 'disputed').length
    };
    const totalResCount = Math.max(1, reservations.length);
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const segments = [
      { key: 'confirmed', label: 'Onaylı', count: stCounts.confirmed, color: '#10b981' },
      { key: 'completed', label: 'Tamamlandı', count: stCounts.completed, color: '#3b82f6' },
      { key: 'pending', label: 'Bekliyor', count: stCounts.pending, color: '#f59e0b' },
      { key: 'cancelled', label: 'İptal / İade', count: stCounts.cancelled, color: '#f43f5e' }
    ];
    let offsetAcc = 0;
    const donutCircles = segments.map(seg => {
      const len = (seg.count / totalResCount) * circumference;
      const html = seg.count > 0
        ? `<circle cx="72" cy="72" r="${radius}" fill="transparent" stroke="${seg.color}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offsetAcc).toFixed(2)}" transform="rotate(-90 72 72)" />`
        : '';
      offsetAcc += len;
      return html;
    }).join('');

    // Mülk kategorisine göre ciro dağılımı
    const listingById = new Map(listings.map(l => [Number(l.id), l]));
    const catTotals = new Map();
    nonCancelledRes.forEach(r => {
      const l = listingById.get(Number(r.listingId));
      const cat = (l && l.categoryLabel) || 'Diğer Konaklama';
      catTotals.set(cat, (catTotals.get(cat) || 0) + Number(r.totalPrice || 0));
    });
    const catEntries = Array.from(catTotals.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxCatRev = Math.max(...catEntries.map(e => e[1]), 1);
    const totalCatRev = Math.max(1, catEntries.reduce((sum, e) => sum + e[1], 0));
    const catColors = ['#ff385c', '#6366f1', '#10b981', '#f59e0b', '#06b6d4'];

    // Kullanıcı bazlı hesap ve ciro dökümü + filtreleme + sayfalama
    const allUserSummaries = this.computeUserFinancialSummaries(d);
    const maxUserVolume = Math.max(...allUserSummaries.map(u => u.totalVolume), 1);

    const f = this.filters.finance;
    const q = String(f.search || '').trim().toLocaleLowerCase('tr-TR');
    let filteredAccounts = allUserSummaries.filter(item => {
      if (f.role === 'host' && item.user.role !== 'host') return false;
      if (f.role === 'guest' && item.user.role !== 'guest') return false;
      if (f.role === 'active_tx' && item.totalVolume <= 0 && item.listingCount <= 0) return false;
      if (q) {
        const hay = `${item.user.name || ''} ${item.user.email || ''} ${item.user.city || ''} #${item.user.id}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filteredAccounts = filteredAccounts.slice();
    if (f.sort === 'host_gross') filteredAccounts.sort((a, b) => b.hostGross - a.hostGross);
    else if (f.sort === 'guest_spent') filteredAccounts.sort((a, b) => b.guestSpent - a.guestSpent);
    else if (f.sort === 'listings_desc') filteredAccounts.sort((a, b) => b.listingCount - a.listingCount);
    else if (f.sort === 'name_asc') filteredAccounts.sort((a, b) => String(a.user.name || '').localeCompare(String(b.user.name || ''), 'tr-TR'));
    else filteredAccounts.sort((a, b) => b.totalVolume - a.totalVolume || b.listingCount - a.listingCount);

    const pageSize = f.pageSize || 6;
    const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / pageSize));
    const curPage = Math.min(Math.max(1, f.page || 1), totalPages);
    f.page = curPage;
    const startIdx = (curPage - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, filteredAccounts.length);
    const pagedAccounts = filteredAccounts.slice(startIdx, endIdx);

    const roleFilterPills = [
      { id: 'all', label: 'Tümü' },
      { id: 'active_tx', label: '💰 İşlemi / İlanı Olanlar' },
      { id: 'host', label: '🏠 Ev Sahipleri' },
      { id: 'guest', label: '🧳 Misafirler' }
    ];

    return `
      <!-- ÜST ÖZET KPI KARTLARI -->
      <div class="stats-grid" style="margin-bottom:22px;">
        <div class="stat-card">
          <div class="stat-label">Toplam Brüt Ciro</div>
          <div class="stat-value" style="color:var(--brand);">${app.formatPrice(s.totalRevenue || 0)}</div>
          <div class="stat-sub">Net Komisyon: <strong>${app.formatPrice(s.platformNetCommission || 0)}</strong></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Ev Sahibi Net Hakediş</div>
          <div class="stat-value" style="color:var(--emerald-600);">${app.formatPrice(totalHostNet)}</div>
          <div class="stat-sub">İade Edilen: <strong>${app.formatPrice(totalRefunded)}</strong></div>
        </div>
        <div class="stat-card" style="cursor:pointer;" onclick="adminApp.setSection('reservations')">
          <div class="stat-label">Rezervasyon Performansı</div>
          <div class="stat-value">${stCounts.confirmed + stCounts.completed} <span style="font-size:0.9rem;color:var(--slate-500);">/ ${reservations.length}</span></div>
          <div class="stat-sub">${stCounts.cancelled} İptal · Detaya Git →</div>
        </div>
        <div class="stat-card" style="cursor:pointer;" onclick="adminApp.setSection('listings')">
          <div class="stat-label">Aktif İlan / Kayıtlı Üye</div>
          <div class="stat-value">${s.activeListingsCount || 0} İlan</div>
          <div class="stat-sub">${s.pendingListingsCount || 0} Onay Bekliyor · ${s.totalUsers || 0} Üye →</div>
        </div>
      </div>

      <!-- 2 SÜTUNLU GRAFİK PANELİ -->
      <div class="admin-charts-grid">
        <div class="panel-card admin-chart-clickable" style="margin-bottom:0;" role="button" tabindex="0"
             title="Detaylı aylık ciro, komisyon ve büyüme analiz sayfasını açmak için tıklayın"
             onclick="adminApp.openFinanceDetailView()"
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();adminApp.openFinanceDetailView();}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:wrap;">
            <div>
              <h2 style="font-size:1.05rem;font-weight:800;margin:0;">📈 Aylık Ciro & Yeni Üye Trendi</h2>
              <div style="font-size:0.74rem;color:var(--slate-500);margin-top:2px;">
                ${app.escapeHtml(seriesInfo.rangeLabel)} (${monthly.length} ay) · Detaylı rapor ve özel tarih aralığı için tıklayın
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <select class="admin-date-range-select"
                      aria-label="Ciro Dönem Filtresi"
                      onclick="event.stopPropagation()"
                      onchange="event.stopPropagation(); adminApp.setFinanceDatePreset(this.value)">
                <option value="3m" ${this.state.financeDatePreset === '3m' ? 'selected' : ''}>Son 3 Ay</option>
                <option value="6m" ${this.state.financeDatePreset === '6m' ? 'selected' : ''}>Son 6 Ay</option>
                <option value="12m" ${this.state.financeDatePreset === '12m' ? 'selected' : ''}>Son 12 Ay</option>
                ${seriesInfo.years.map(yr => `<option value="y${yr}" ${this.state.financeDatePreset === `y${yr}` ? 'selected' : ''}>${yr} Yılı</option>`).join('')}
                <option value="all" ${this.state.financeDatePreset === 'all' ? 'selected' : ''}>Tüm Zamanlar (${seriesInfo.all.length} Ay)</option>
                ${this.state.financeDatePreset === 'custom' ? `<option value="custom" selected>Özel Tarih Aralığı</option>` : ''}
              </select>
              <span class="admin-chart-cta-pill">🔍 Detaylı Analiz →</span>
            </div>
          </div>
          <div class="admin-bar-chart-area">
            ${monthly.map((m) => {
              const pct = Math.max(14, Math.round((Number(m.revenue || 0) / maxRev) * 100));
              const compactRev = monthly.length > 8 && Number(m.revenue || 0) >= 1000
                ? `${(Number(m.revenue) / 1000).toFixed(1).replace('.0', '').replace('.', ',')}B ₺`
                : app.formatPrice(m.revenue);
              return `
                <div class="admin-bar-col"
                     onclick="event.stopPropagation(); adminApp.openFinanceDetailView('${app.escapeHtml(m.ym)}')"
                     title="${app.escapeHtml(m.month)} detayını aç: ${app.formatPrice(m.revenue)} (${m.reservations || 0} rez., +${m.newUsers || 0} üye)">
                  <div style="font-size:0.66rem;font-weight:800;color:var(--slate-700);margin-bottom:5px;text-align:center;white-space:nowrap;">${compactRev}</div>
                  <div class="admin-bar-fill" style="height:${pct}%;"></div>
                  <div style="font-size:0.72rem;font-weight:700;margin-top:7px;color:var(--slate-800);white-space:nowrap;">${app.escapeHtml(m.month)}</div>
                  <div style="font-size:0.64rem;color:var(--emerald-600);font-weight:700;white-space:nowrap;">+${m.newUsers} üye</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel-card" style="margin-bottom:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;gap:8px;flex-wrap:wrap;">
            <h2 style="font-size:1.05rem;font-weight:800;margin:0;">🍩 Durum Dağılımı & Kategori Ciro Payı</h2>
          </div>
          <div class="admin-donut-split">
            <div style="display:flex;flex-direction:column;align-items:center;">
              <svg width="144" height="144" viewBox="0 0 144 144" aria-label="Rezervasyon dağılımı">
                <circle cx="72" cy="72" r="${radius}" fill="transparent" stroke="rgba(148,163,184,0.22)" stroke-width="18" />
                ${donutCircles}
                <text x="72" y="69" text-anchor="middle" fill="var(--slate-900)" font-size="22" font-weight="800">${reservations.length}</text>
                <text x="72" y="86" text-anchor="middle" fill="var(--slate-500)" font-size="10" font-weight="700">REZERVASYON</text>
              </svg>
              <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px;">
                ${segments.map(seg => `
                  <span style="display:inline-flex;align-items:center;gap:4px;font-size:0.68rem;font-weight:700;color:var(--slate-600);">
                    <span style="width:8px;height:8px;border-radius:50%;background:${seg.color};display:inline-block;"></span>
                    ${seg.label}: ${seg.count}
                  </span>
                `).join('')}
              </div>
            </div>

            <div style="width:100%;">
              <div style="font-size:0.74rem;font-weight:800;color:var(--slate-500);text-transform:uppercase;margin-bottom:10px;letter-spacing:0.03em;">
                Kategori Bazlı Ciro Dağılımı
              </div>
              ${catEntries.length === 0 ? `
                <div style="font-size:0.82rem;color:var(--slate-500);">Henüz aktif rezervasyon cirosu oluşmadı.</div>
              ` : catEntries.map(([cat, rev], idx) => {
                const widthPct = Math.max(8, Math.round((rev / maxCatRev) * 100));
                const sharePct = Math.round((rev / totalCatRev) * 100);
                const barColor = catColors[idx % catColors.length];
                return `
                  <div class="admin-cat-bar-row">
                    <div style="display:flex;justify-content:space-between;font-size:0.77rem;font-weight:700;margin-bottom:3px;gap:6px;">
                      <span style="color:var(--slate-800);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${app.escapeHtml(cat)}</span>
                      <span style="color:var(--slate-600);white-space:nowrap;">${app.formatPrice(rev)} <span style="opacity:0.7;">(%${sharePct})</span></span>
                    </div>
                    <div class="admin-mini-progress-track" style="margin-top:0;height:7px;">
                      <div style="width:${widthPct}%;height:100%;border-radius:999px;background:${barColor};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- KULLANICILARA GÖRE AYRI AYRI HESAP VE CİRO TABLOSU -->
      <div class="panel-card" id="adminSection_finance">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <h2 style="font-size:1.12rem;font-weight:800;margin:0;">💼 Kullanıcı Bazlı Hesap & Ciro Özeti (${filteredAccounts.length}${filteredAccounts.length !== allUserSummaries.length ? ` / ${allUserSummaries.length}` : ''})</h2>
            <p style="font-size:0.8rem;color:var(--slate-500);margin:3px 0 0;">Her kullanıcının ev sahibi kazancı, misafir harcaması, platform komisyonu ve işlem grafiğini ayrı ayrı inceleyin.</p>
          </div>
        </div>

        <div class="list-filter-toolbar">
          <div class="list-filter-pills">
            ${roleFilterPills.map(p => `
              <button type="button"
                      class="cat-pill ${f.role === p.id ? 'active' : ''}"
                      style="padding:6px 12px;font-size:0.78rem;"
                      onclick="adminApp.setAdminFilter('finance', 'role', '${p.id}')">
                ${p.label}
              </button>
            `).join('')}
          </div>
          <div class="list-filter-inputs">
            <input type="text"
                   id="adminFinanceSearchInput"
                   class="form-control list-filter-search"
                   placeholder="🔍 Kullanıcı, e-posta veya şehir..."
                   value="${app.escapeHtml(f.search)}"
                   oninput="adminApp.setAdminFilter('finance', 'search', this.value, 'adminFinanceSearchInput')" />
            <select class="form-control list-filter-select"
                    onchange="adminApp.setAdminFilter('finance', 'sort', this.value)">
              <option value="volume_desc" ${f.sort === 'volume_desc' ? 'selected' : ''}>Toplam Ciro Hacmi</option>
              <option value="host_gross" ${f.sort === 'host_gross' ? 'selected' : ''}>Ev Sahibi Geliri</option>
              <option value="guest_spent" ${f.sort === 'guest_spent' ? 'selected' : ''}>Misafir Harcaması</option>
              <option value="listings_desc" ${f.sort === 'listings_desc' ? 'selected' : ''}>İlan Sayısı</option>
              <option value="name_asc" ${f.sort === 'name_asc' ? 'selected' : ''}>Ad (A → Z)</option>
            </select>
          </div>
        </div>

        ${filteredAccounts.length === 0 ? `
          <div style="text-align:center;padding:30px 16px;color:var(--slate-500);">
            <div>Seçili filtrelere uygun kullanıcı hesabı bulunamadı.</div>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="adminApp.resetAdminFilters('finance')">Filtreleri Temizle</button>
          </div>
        ` : `
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Kullanıcı Hesabı</th>
                  <th>İlan & İşlem</th>
                  <th>Ev Sahibi Ciro / Net</th>
                  <th>Misafir Harcaması</th>
                  <th>Ciro Payı Grafiği</th>
                  <th>Hesap Detayı</th>
                </tr>
              </thead>
              <tbody>
                ${pagedAccounts.map(item => {
                  const u = item.user;
                  const volPct = item.totalVolume > 0 ? Math.max(6, Math.round((item.totalVolume / maxUserVolume) * 100)) : 0;
                  return `
                    <tr>
                      <td>
                        <div style="display:flex;align-items:center;gap:10px;">
                          <img src="${app.escapeHtml(u.avatar || '')}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;flex-shrink:0;border:1.5px solid var(--slate-200);" />
                          <div>
                            <div style="font-weight:800;font-size:0.88rem;">${app.escapeHtml(u.name)}</div>
                            <div style="font-size:0.74rem;color:var(--slate-500);display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:2px;">
                              <span class="role-badge ${u.role}" style="font-size:0.65rem;padding:1px 7px;">${this.formatRole(u.role)}</span>
                              <span>${app.escapeHtml(u.city || '')}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style="font-weight:700;font-size:0.84rem;">🏠 ${item.listingCount} İlan</div>
                        <div style="font-size:0.74rem;color:var(--slate-500);">Gelen: ${item.hostResCount} · Seyahat: ${item.guestResCount}</div>
                      </td>
                      <td>
                        <div style="font-weight:800;color:var(--slate-900);">${app.formatPrice(item.hostGross)}</div>
                        <div style="font-size:0.74rem;color:var(--emerald-600);font-weight:700;">Net: ${app.formatPrice(item.hostNet)}</div>
                      </td>
                      <td>
                        <div style="font-weight:800;color:var(--slate-900);">${app.formatPrice(item.guestSpent)}</div>
                        ${item.guestRefunded > 0 ? `<div style="font-size:0.72rem;color:var(--rose-600);">İade: ${app.formatPrice(item.guestRefunded)}</div>` : `<div style="font-size:0.72rem;color:var(--slate-400);">Komisyon: ${app.formatPrice(item.hostCommission)}</div>`}
                      </td>
                      <td>
                        <div style="font-size:0.76rem;font-weight:800;color:var(--slate-700);">${app.formatPrice(item.totalVolume)}</div>
                        <div class="admin-mini-progress-track">
                          <div class="admin-mini-progress-fill" style="width:${volPct}%;"></div>
                        </div>
                      </td>
                      <td>
                        <button type="button" class="btn btn-outline btn-sm" onclick="adminApp.openUserAccountModal(${u.id})">📊 Grafik & Detay</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${this.renderPaginationBar('finance', curPage, totalPages, startIdx, endIdx, filteredAccounts.length, 'hesap')}
        `}
      </div>
    `;
  },

  // ============================================================================
  // DETAY SAYFASI: 📈 AYLIK CİRO, KOMİSYON & BÜYÜME ANALİZİ (Grafiğe Tıklanınca)
  // ============================================================================
  renderFinanceDetailView(d) {
    const s = d.stats || {};
    const seriesInfo = this.getFilteredMonthlySeries(d);
    const allMonths = seriesInfo.all;
    const filteredMonths = seriesInfo.filtered;
    const reservations = d.reservations || [];
    const listings = d.listings || [];
    const nonCancelledRes = reservations.filter(r => r.status !== 'cancelled');

    const effectiveCommRate = (Number(s.totalRevenue || 0) > 0 && Number(s.platformNetCommission || 0) > 0)
      ? Math.min(0.35, Math.max(0.10, Number(s.platformNetCommission) / Number(s.totalRevenue)))
      : 0.18;

    const rows = filteredMonths.map((m, idx) => {
      const revenue = Math.max(0, Number(m.revenue || 0));
      const resCount = Math.max(0, Number(m.reservations || 0));
      const newUsers = Math.max(0, Number(m.newUsers || 0));
      const isGlobalLatest = m.globalIdx === allMonths.length - 1;
      const commission = isGlobalLatest && Number(s.platformNetCommission || 0) > 0
        ? Math.round(Number(s.platformNetCommission))
        : Math.round(revenue * effectiveCommRate);
      const hostPayout = Math.max(0, revenue - commission);
      const aov = resCount > 0 ? Math.round(revenue / resCount) : 0;
      const revPerNewUser = newUsers > 0 ? Math.round(revenue / newUsers) : 0;
      const prevGlobal = m.globalIdx > 0 ? allMonths[m.globalIdx - 1] : null;
      const prevRev = prevGlobal ? Number(prevGlobal.revenue || 0) : null;
      const momRevPct = (prevRev && prevRev > 0)
        ? Math.round(((revenue - prevRev) / prevRev) * 1000) / 10
        : null;
      const prevUsers = prevGlobal ? Number(prevGlobal.newUsers || 0) : null;
      const momUserPct = (prevUsers && prevUsers > 0)
        ? Math.round(((newUsers - prevUsers) / prevUsers) * 1000) / 10
        : null;
      return {
        idx,
        ym: m.ym,
        year: m.year,
        month: m.month || `Ay ${idx + 1}`,
        revenue,
        commission,
        hostPayout,
        reservations: resCount,
        newUsers,
        aov,
        revPerNewUser,
        momRevPct,
        momUserPct
      };
    });

    const totalPeriodRev = rows.reduce((sum, r) => sum + r.revenue, 0);
    const totalPeriodComm = rows.reduce((sum, r) => sum + r.commission, 0);
    const totalPeriodHostPayout = rows.reduce((sum, r) => sum + r.hostPayout, 0);
    const totalPeriodRes = rows.reduce((sum, r) => sum + r.reservations, 0);
    const totalPeriodNewUsers = rows.reduce((sum, r) => sum + r.newUsers, 0);
    const avgPeriodAov = totalPeriodRes > 0 ? Math.round(totalPeriodRev / totalPeriodRes) : 0;
    const avgMonthlyRev = rows.length > 0 ? Math.round(totalPeriodRev / rows.length) : 0;

    const latestRow = rows.length > 0 ? rows[rows.length - 1] : null;
    const peakRevRow = rows.reduce((best, r) => (!best || r.revenue > best.revenue ? r : best), null);
    const peakUserRow = rows.reduce((best, r) => (!best || r.newUsers > best.newUsers ? r : best), null);

    let selRow = rows.find(r => r.ym === this.state.financeDetailSelectedYm);
    if (!selRow && rows.length > 0) {
      selRow = rows[rows.length - 1];
      this.state.financeDetailSelectedYm = selRow.ym;
    }
    const selIdx = selRow ? selRow.idx : 0;
    const selectedRow = selRow || {
      ym: '', month: '-', revenue: 0, commission: 0, hostPayout: 0, reservations: 0, newUsers: 0, aov: 0, revPerNewUser: 0, momRevPct: null
    };

    const isDenseChart = rows.length > 8;
    const formatCompactTry = (v) => {
      const num = Number(v || 0);
      if (num >= 1000000) return `${(num / 1000000).toFixed(2).replace('.', ',')}M ₺`;
      if (num >= 1000) return `${(num / 1000).toFixed(1).replace('.0', '').replace('.', ',')}B ₺`;
      return `${Math.round(num)} ₺`;
    };

    const metricConfigs = {
      revenue: {
        key: 'revenue',
        label: '💰 Brüt Ciro',
        shortLabel: 'Brüt Ciro',
        color: '#ff385c',
        colorLight: 'rgba(255, 56, 92, 0.22)',
        colorSoft: 'rgba(255, 56, 92, 0.06)',
        gradientCss: 'linear-gradient(135deg, #ff385c 0%, #e11d48 100%)',
        formatVal: (v) => (isDenseChart ? formatCompactTry(v) : app.formatPrice(v)),
        formatAxis: (v) => (v >= 1000 ? `${Math.round(v / 1000)}B ₺` : `${Math.round(v)} ₺`),
        subLine: (r) => (isDenseChart ? `+${r.newUsers} üye` : `${r.reservations} rez. · +${r.newUsers} üye`)
      },
      commission: {
        key: 'commission',
        label: '🏦 Net Komisyon',
        shortLabel: 'Net Komisyon',
        color: '#6366f1',
        colorLight: 'rgba(99, 102, 241, 0.24)',
        colorSoft: 'rgba(99, 102, 241, 0.06)',
        gradientCss: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
        formatVal: (v) => (isDenseChart ? formatCompactTry(v) : app.formatPrice(v)),
        formatAxis: (v) => (v >= 1000 ? `${Math.round(v / 1000)}B ₺` : `${Math.round(v)} ₺`),
        subLine: (r) => (isDenseChart ? `${r.reservations} rez.` : `Brüt: ${app.formatPrice(r.revenue)}`)
      },
      reservations: {
        key: 'reservations',
        label: '🧳 Rezervasyon',
        shortLabel: 'Rezervasyon Adedi',
        color: '#0ea5e9',
        colorLight: 'rgba(14, 165, 233, 0.24)',
        colorSoft: 'rgba(14, 165, 233, 0.06)',
        gradientCss: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
        formatVal: (v) => `${v} rez.`,
        formatAxis: (v) => `${Math.round(v)}`,
        subLine: (r) => (isDenseChart ? formatCompactTry(r.aov) : `Ort. ${app.formatPrice(r.aov)}`)
      },
      newUsers: {
        key: 'newUsers',
        label: '👥 Yeni Üye',
        shortLabel: 'Yeni Üye Kazanımı',
        color: '#10b981',
        colorLight: 'rgba(16, 185, 129, 0.24)',
        colorSoft: 'rgba(16, 185, 129, 0.06)',
        gradientCss: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        formatVal: (v) => `+${v} üye`,
        formatAxis: (v) => `+${Math.round(v)}`,
        subLine: (r) => (isDenseChart ? formatCompactTry(r.revenue) : `${app.formatPrice(r.revenue)}`)
      }
    };
    const activeMetric = metricConfigs[this.state.financeDetailMetric] || metricConfigs.revenue;

    // SVG Combo Chart (Area + Trend Line + Interactive Bars — 24 aya kadar taşmadan esnek ölçeklenir)
    const svgW = Math.max(880, rows.length * 76);
    const svgH = 315;
    const padL = 68;
    const padR = 28;
    const padT = 36;
    const padB = 64;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const metricVals = rows.map(r => Number(r[activeMetric.key] || 0));
    const maxVal = Math.max(...metricVals, 1) * 1.15;
    const stepX = rows.length > 0 ? plotW / rows.length : plotW;
    const barW = Math.min(54, Math.max(24, stepX * 0.44));

    const pts = rows.map((r, i) => {
      const val = Number(r[activeMetric.key] || 0);
      const cx = padL + stepX * i + stepX / 2;
      const ratio = Math.max(0, Math.min(1, val / maxVal));
      const cy = padT + plotH - ratio * plotH;
      const barH = Math.max(6, ratio * plotH);
      return { r, i, val, cx, cy, barH };
    });

    const yGridTicks = [0, 0.25, 0.5, 0.75, 1].map(t => {
      const y = padT + plotH - t * plotH;
      const tickVal = maxVal * t;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${svgW - padR}" y2="${y.toFixed(1)}"
              stroke="rgba(148,163,184,0.28)" stroke-dasharray="${t === 0 ? '0' : '4 4'}" stroke-width="1" />
        <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end"
              fill="var(--slate-500)" font-size="11" font-weight="600">${app.escapeHtml(activeMetric.formatAxis(tickVal))}</text>
      `;
    }).join('');

    const linePointsStr = pts.map(p => `${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ');
    const areaPathStr = pts.length > 0
      ? `M ${pts[0].cx.toFixed(1)},${(padT + plotH).toFixed(1)} ` +
        pts.map(p => `L ${p.cx.toFixed(1)},${p.cy.toFixed(1)}`).join(' ') +
        ` L ${pts[pts.length - 1].cx.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';

    const svgBarsAndNodes = pts.map(p => {
      const isSelected = p.r.ym === selectedRow.ym;
      const bx = p.cx - barW / 2;
      const by = padT + plotH - p.barH;
      return `
        <g class="admin-svg-bar-group" onclick="adminApp.selectFinanceDetailMonth('${app.escapeHtml(p.r.ym)}')">
          ${isSelected ? `<rect x="${(p.cx - stepX * 0.45).toFixed(1)}" y="${padT - 8}" width="${(stepX * 0.90).toFixed(1)}" height="${plotH + 56}" rx="12" fill="${activeMetric.colorSoft}" stroke="${activeMetric.colorLight}" stroke-width="1.2" />` : ''}
          <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${p.barH.toFixed(1)}" rx="8"
                fill="url(#adminDetailBarGrad)" opacity="${isSelected ? '0.96' : '0.45'}" />
          <circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="${isSelected ? '7.5' : '5'}"
                  fill="#ffffff" stroke="${activeMetric.color}" stroke-width="${isSelected ? '3.5' : '2.6'}" />
          ${isSelected ? `<circle cx="${p.cx.toFixed(1)}" cy="${p.cy.toFixed(1)}" r="12.5" fill="none" stroke="${activeMetric.color}" stroke-width="1.5" opacity="0.4" />` : ''}
          <text x="${p.cx.toFixed(1)}" y="${Math.max(16, p.cy - 13).toFixed(1)}" text-anchor="middle"
                fill="${isSelected ? activeMetric.color : 'var(--slate-800)'}" font-size="${isDenseChart ? '10.5' : (isSelected ? '12.5' : '11.5')}" font-weight="800">
            ${app.escapeHtml(activeMetric.formatVal(p.val))}
          </text>
          <text x="${p.cx.toFixed(1)}" y="${(padT + plotH + 22).toFixed(1)}" text-anchor="middle"
                fill="${isSelected ? activeMetric.color : 'var(--slate-800)'}" font-size="${isDenseChart ? '10.8' : '12'}" font-weight="${isSelected ? '800' : '700'}">
            ${app.escapeHtml(p.r.month)}
          </text>
          <text x="${p.cx.toFixed(1)}" y="${(padT + plotH + 39).toFixed(1)}" text-anchor="middle"
                fill="var(--slate-500)" font-size="${isDenseChart ? '9.8' : '10.5'}" font-weight="600">
            ${app.escapeHtml(activeMetric.subLine(p.r))}
          </text>
        </g>
      `;
    }).join('');

    // Şehir Bazlı Ciro Sıralaması (Top 6)
    const listingById = new Map(listings.map(l => [Number(l.id), l]));
    const cityMap = new Map();
    nonCancelledRes.forEach(r => {
      const l = listingById.get(Number(r.listingId));
      const cityName = (l && (l.city || (l.location ? String(l.location).split(',')[0].trim() : ''))) || 'Diğer';
      const entry = cityMap.get(cityName) || { city: cityName, revenue: 0, count: 0, commission: 0 };
      entry.revenue += Number(r.totalPrice || 0);
      entry.commission += Math.max(0, Number(r.totalPrice || 0) - Number(r.hostNetPayout || 0));
      entry.count += 1;
      cityMap.set(cityName, entry);
    });
    const topCities = Array.from(cityMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
    const maxCityRev = Math.max(...topCities.map(c => c.revenue), 1);
    const totalCityRev = Math.max(1, topCities.reduce((sum, c) => sum + c.revenue, 0));

    // En Çok Gelir Getiren Mülkler (Top 5)
    const listingRevMap = new Map();
    nonCancelledRes.forEach(r => {
      const lid = Number(r.listingId);
      const l = listingById.get(lid);
      const entry = listingRevMap.get(lid) || {
        id: lid,
        title: (l && l.title) || r.listingTitle || `İlan #${lid}`,
        city: (l && l.city) || '',
        hostName: (l && l.hostName) || r.hostName || 'Ev Sahibi',
        revenue: 0,
        hostNet: 0,
        count: 0
      };
      entry.revenue += Number(r.totalPrice || 0);
      entry.hostNet += Number(r.hostNetPayout || 0);
      entry.count += 1;
      listingRevMap.set(lid, entry);
    });
    const topListings = Array.from(listingRevMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const maxListingRev = Math.max(...topListings.map(x => x.revenue), 1);
    const barPalette = ['#ff385c', '#6366f1', '#10b981', '#0ea5e9', '#f59e0b', '#ec4899'];

    const formatMomBadge = (pct) => {
      if (pct === null || pct === undefined) {
        return `<span class="status-pill" style="font-size:0.7rem;background:var(--slate-100);color:var(--slate-500);">Baz Ay</span>`;
      }
      if (pct > 0) {
        return `<span class="status-pill active" style="font-size:0.7rem;">▲ +%${pct}</span>`;
      }
      if (pct < 0) {
        return `<span class="status-pill cancelled" style="font-size:0.7rem;">▼ %${pct}</span>`;
      }
      return `<span class="status-pill" style="font-size:0.7rem;background:var(--slate-100);color:var(--slate-600);">— %0</span>`;
    };

    const maxRowRev = Math.max(...rows.map(r => r.revenue), 1);

    return `
      <!-- ÜST BAŞLIK & GERİ DÖNÜŞ -->
      <div class="admin-detail-header">
        <div style="display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm no-print" onclick="adminApp.setSection('finance')" style="margin-top:2px;">
            ← Hesap & Ciro'ya Dön
          </button>
          <div>
            <div style="font-size:0.74rem;font-weight:700;color:var(--slate-500);text-transform:uppercase;letter-spacing:0.05em;">
              📊 Hesap & Ciro / Detaylı Trend Analizi
            </div>
            <h1 style="font-size:1.45rem;font-weight:800;margin:2px 0 4px;">📈 Detaylı Aylık Ciro, Komisyon & Büyüme Raporu</h1>
            <div style="font-size:0.84rem;color:var(--slate-500);">
              Aylık bazda brüt gelir, platform komisyonu, ev sahibi hakedişleri, yeni üye kazanımı ve bölgesel ciro performansı
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;" class="no-print">
          <span class="status-pill active" style="font-size:0.74rem;">📅 ${app.escapeHtml(seriesInfo.rangeLabel)} · ${rows.length} Aylık Seri</span>
          <button type="button" class="btn btn-dark btn-sm" onclick="window.print()">🖨️ Yazdır / PDF</button>
        </div>
      </div>

      <!-- TARİH & DÖNEM FİLTRE ÇUBUĞU (EN ESKİ TARİHE KADAR) -->
      <div class="admin-date-filter-bar no-print">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:0.76rem;font-weight:800;color:var(--slate-500);text-transform:uppercase;letter-spacing:0.04em;">📅 Dönem Filtresi:</span>
          <div class="admin-period-pills">
            ${[
              { id: '3m', label: 'Son 3 Ay' },
              { id: '6m', label: 'Son 6 Ay' },
              { id: '12m', label: 'Son 12 Ay' },
              ...seriesInfo.years.map(yr => ({ id: `y${yr}`, label: `${yr} Yılı` })),
              { id: 'all', label: `📆 Tüm Zamanlar (${allMonths.length} Ay)` }
            ].map(p => `
              <button type="button"
                      class="admin-period-pill ${this.state.financeDatePreset === p.id ? 'active' : ''}"
                      onclick="adminApp.setFinanceDatePreset('${p.id}')">
                ${p.label}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="admin-date-range-inputs">
          <label style="font-size:0.74rem;font-weight:700;color:var(--slate-500);">Başlangıç:</label>
          <select class="admin-date-range-select" aria-label="Başlangıç Dönemi"
                  onchange="adminApp.setFinanceCustomRange('from', this.value)">
            ${allMonths.map(m => `
              <option value="${app.escapeHtml(m.ym)}" ${seriesInfo.fromYm === m.ym ? 'selected' : ''}>${app.escapeHtml(m.month)}</option>
            `).join('')}
          </select>
          <span style="font-weight:700;color:var(--slate-400);">→</span>
          <label style="font-size:0.74rem;font-weight:700;color:var(--slate-500);">Bitiş:</label>
          <select class="admin-date-range-select" aria-label="Bitiş Dönemi"
                  onchange="adminApp.setFinanceCustomRange('to', this.value)">
            ${allMonths.map(m => `
              <option value="${app.escapeHtml(m.ym)}" ${seriesInfo.toYm === m.ym ? 'selected' : ''}>${app.escapeHtml(m.month)}</option>
            `).join('')}
          </select>
          ${this.state.financeDatePreset !== '6m' ? `
            <button type="button" class="btn btn-outline btn-sm" style="font-size:0.74rem;padding:5px 10px;" onclick="adminApp.resetFinanceDateRange()">↺ Sıfırla</button>
          ` : ''}
        </div>
      </div>

      <!-- 4 YÖNETİCİ KPI KARTI -->
      <div class="stats-grid" style="margin-bottom:22px;">
        <div class="stat-card">
          <div class="stat-label">${rows.length} Aylık Toplam Brüt Ciro</div>
          <div class="stat-value" style="color:var(--brand);">${app.formatPrice(totalPeriodRev)}</div>
          <div class="stat-sub" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span>Aylık Ort: <strong>${app.formatPrice(avgMonthlyRev)}</strong></span>
            ${latestRow ? formatMomBadge(latestRow.momRevPct) : ''}
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Toplam Net Platform Komisyonu</div>
          <div class="stat-value" style="color:#6366f1;">${app.formatPrice(totalPeriodComm)}</div>
          <div class="stat-sub">Ev Sahibi Net Hakediş: <strong>${app.formatPrice(totalPeriodHostPayout)}</strong></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Ort. Rezervasyon Tutarı (AOV)</div>
          <div class="stat-value" style="color:#0ea5e9;">${app.formatPrice(avgPeriodAov)}</div>
          <div class="stat-sub">Toplam <strong>${totalPeriodRes}</strong> Rezervasyon · Rekor: <strong>${peakRevRow ? app.escapeHtml(peakRevRow.month) : '-'}</strong></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Toplam Yeni Üye Kazanımı</div>
          <div class="stat-value" style="color:var(--emerald-600);">+${totalPeriodNewUsers} Üye</div>
          <div class="stat-sub">En Yüksek Katılım: <strong>${peakUserRow ? `${app.escapeHtml(peakUserRow.month)} (+${peakUserRow.newUsers})` : '-'}</strong></div>
        </div>
      </div>

      <!-- İNTERAKTİF GENİŞ SVG TREND GRAFİĞİ + SEÇİLİ AY SPOTLIGHT -->
      <div class="panel-card" style="margin-bottom:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <h2 style="font-size:1.12rem;font-weight:800;margin:0;">📊 İnteraktif Dönem Trendi — ${app.escapeHtml(activeMetric.shortLabel)}</h2>
            <div style="font-size:0.78rem;color:var(--slate-500);margin-top:2px;">
              Grafikteki herhangi bir aya tıklayarak o dönemin ayrıntılı gelir ve büyüme özetini aşağıda inceleyebilirsiniz.
            </div>
          </div>
          <div class="admin-metric-pills no-print">
            ${Object.values(metricConfigs).map(mc => {
              const isAct = mc.key === activeMetric.key;
              return `
                <button type="button"
                        class="admin-metric-pill ${isAct ? 'active' : ''}"
                        style="${isAct ? `background:${mc.gradientCss};` : ''}"
                        onclick="adminApp.setFinanceDetailMetric('${mc.key}')">
                  ${mc.label}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div class="admin-detail-svg-wrap">
          <svg viewBox="0 0 ${svgW} ${svgH}" style="width:${rows.length > 10 ? `${svgW}px` : '100%'};min-width:${Math.min(svgW, 580)}px;height:auto;display:block;" role="img" aria-label="Aylık detaylı finans grafiği">
            <defs>
              <linearGradient id="adminDetailBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${activeMetric.color}" stop-opacity="0.92" />
                <stop offset="100%" stop-color="${activeMetric.color}" stop-opacity="0.28" />
              </linearGradient>
              <linearGradient id="adminDetailAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="${activeMetric.color}" stop-opacity="0.22" />
                <stop offset="100%" stop-color="${activeMetric.color}" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            ${yGridTicks}
            ${areaPathStr ? `<path d="${areaPathStr}" fill="url(#adminDetailAreaGrad)" />` : ''}
            ${linePointsStr ? `<polyline points="${linePointsStr}" fill="none" stroke="${activeMetric.color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />` : ''}
            ${svgBarsAndNodes}
          </svg>
        </div>

        <!-- SEÇİLİ AY SPOTLIGHT ŞERİDİ -->
        <div class="admin-month-spotlight">
          <div class="admin-spotlight-cell">
            <span class="admin-spotlight-label">Seçili Dönem</span>
            <span class="admin-spotlight-val" style="color:var(--brand);">${app.escapeHtml(selectedRow.month)}</span>
            <div>${formatMomBadge(selectedRow.momRevPct)}</div>
          </div>
          <div class="admin-spotlight-cell">
            <span class="admin-spotlight-label">Brüt Ciro</span>
            <span class="admin-spotlight-val">${app.formatPrice(selectedRow.revenue)}</span>
            <span style="font-size:0.7rem;color:var(--slate-500);">Dönem Payı: %${totalPeriodRev > 0 ? Math.round((selectedRow.revenue / totalPeriodRev) * 100) : 0}</span>
          </div>
          <div class="admin-spotlight-cell">
            <span class="admin-spotlight-label">Platform Komisyonu</span>
            <span class="admin-spotlight-val" style="color:#6366f1;">${app.formatPrice(selectedRow.commission)}</span>
            <span style="font-size:0.7rem;color:var(--slate-500);">Oran: ~%${selectedRow.revenue > 0 ? Math.round((selectedRow.commission / selectedRow.revenue) * 100) : 18}</span>
          </div>
          <div class="admin-spotlight-cell">
            <span class="admin-spotlight-label">Ev Sahibi Hakediş</span>
            <span class="admin-spotlight-val" style="color:var(--emerald-600);">${app.formatPrice(selectedRow.hostPayout)}</span>
            <span style="font-size:0.7rem;color:var(--slate-500);">Net Aktarım</span>
          </div>
          <div class="admin-spotlight-cell">
            <span class="admin-spotlight-label">Rezervasyon / AOV</span>
            <span class="admin-spotlight-val">${selectedRow.reservations} Rez.</span>
            <span style="font-size:0.7rem;color:var(--slate-500);">Ort: ${app.formatPrice(selectedRow.aov)}</span>
          </div>
          <div class="admin-spotlight-cell">
            <span class="admin-spotlight-label">Yeni Üye Kazanımı</span>
            <span class="admin-spotlight-val" style="color:var(--emerald-600);">+${selectedRow.newUsers} Üye</span>
            <span style="font-size:0.7rem;color:var(--slate-500);">Üye Başı: ${app.formatPrice(selectedRow.revPerNewUser)}</span>
          </div>
        </div>
      </div>

      <!-- 2 SÜTUNLU BÖLGE VE MÜLK CİRO KIRILIMI -->
      <div class="admin-detail-two-col">
        <div class="panel-card" style="margin-bottom:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:8px;">
            <h2 style="font-size:1.05rem;font-weight:800;margin:0;">🏙️ Şehir Bazlı Ciro Sıralaması</h2>
            <span class="status-pill active" style="font-size:0.7rem;">Top ${topCities.length} Bölge</span>
          </div>
          ${topCities.length === 0 ? `
            <div style="font-size:0.84rem;color:var(--slate-500);padding:20px 0;">Henüz aktif rezervasyon cirosu bulunmuyor.</div>
          ` : topCities.map((c, idx) => {
            const wPct = Math.max(8, Math.round((c.revenue / maxCityRev) * 100));
            const sharePct = Math.round((c.revenue / totalCityRev) * 100);
            const col = barPalette[idx % barPalette.length];
            return `
              <div style="margin-bottom:13px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;font-size:0.83rem;">
                  <div style="font-weight:800;color:var(--slate-800);display:flex;align-items:center;gap:6px;min-width:0;">
                    <span style="width:20px;height:20px;border-radius:6px;background:${col};color:#fff;font-size:0.7rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${idx + 1}</span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${app.escapeHtml(c.city)}</span>
                    <span style="font-size:0.72rem;font-weight:600;color:var(--slate-500);">(${c.count} rez.)</span>
                  </div>
                  <div style="font-weight:800;color:var(--slate-900);white-space:nowrap;">
                    ${app.formatPrice(c.revenue)} <span style="font-size:0.72rem;color:var(--slate-500);font-weight:700;">(%${sharePct})</span>
                  </div>
                </div>
                <div class="admin-mini-progress-track" style="height:8px;margin-top:0;">
                  <div style="height:100%;width:${wPct}%;border-radius:999px;background:${col};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="panel-card" style="margin-bottom:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:8px;">
            <h2 style="font-size:1.05rem;font-weight:800;margin:0;">🏠 En Çok Gelir Getiren Mülkler</h2>
            <span class="status-pill" style="font-size:0.7rem;background:rgba(99,102,241,0.12);color:#6366f1;">Top ${topListings.length} İlan</span>
          </div>
          ${topListings.length === 0 ? `
            <div style="font-size:0.84rem;color:var(--slate-500);padding:20px 0;">Henüz mülk bazlı gelir kaydı bulunmuyor.</div>
          ` : topListings.map((item, idx) => {
            const wPct = Math.max(8, Math.round((item.revenue / maxListingRev) * 100));
            const col = barPalette[(idx + 1) % barPalette.length];
            return `
              <div style="margin-bottom:13px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:4px;">
                  <div style="min-width:0;">
                    <div style="font-weight:800;font-size:0.83rem;color:var(--slate-800);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                      ${idx + 1}. ${app.escapeHtml(item.title)}
                    </div>
                    <div style="font-size:0.72rem;color:var(--slate-500);">
                      ${app.escapeHtml(item.hostName)}${item.city ? ` · ${app.escapeHtml(item.city)}` : ''} · ${item.count} rezervasyon
                    </div>
                  </div>
                  <div style="text-align:right;white-space:nowrap;">
                    <div style="font-weight:800;font-size:0.84rem;color:var(--slate-900);">${app.formatPrice(item.revenue)}</div>
                    <div style="font-size:0.7rem;color:var(--emerald-600);font-weight:700;">Net: ${app.formatPrice(item.hostNet)}</div>
                  </div>
                </div>
                <div class="admin-mini-progress-track" style="height:7px;margin-top:0;">
                  <div style="height:100%;width:${wPct}%;border-radius:999px;background:${col};"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- AYLIK FİNANSAL KIRILIM TABLOSU -->
      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <h2 style="font-size:1.1rem;font-weight:800;margin:0;">🧾 Aylık Finansal Kırılım & Büyüme Tablosu</h2>
            <div style="font-size:0.78rem;color:var(--slate-500);margin-top:2px;">
              Herhangi bir satıra tıklayarak ilgili dönemi üstteki grafikte vurgulayabilirsiniz.
            </div>
          </div>
          <span class="status-pill" style="font-size:0.72rem;background:var(--slate-100);color:var(--slate-600);">Seçili Ay: ${app.escapeHtml(selectedRow.month)}</span>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Dönem</th>
                <th>Rezervasyon</th>
                <th>Brüt Ciro</th>
                <th>Ev Sahibi Hakediş</th>
                <th>Platform Komisyonu</th>
                <th>Ort. Rezervasyon (AOV)</th>
                <th>Yeni Üye</th>
                <th>Önceki Aya Göre (MoM)</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => {
                const isSel = r.ym === selectedRow.ym;
                const revBarPct = Math.max(8, Math.round((r.revenue / maxRowRev) * 100));
                return `
                  <tr class="admin-ledger-row ${isSel ? 'admin-ledger-row-selected' : ''}" onclick="adminApp.selectFinanceDetailMonth('${app.escapeHtml(r.ym)}')">
                    <td>
                      <div style="font-weight:800;font-size:0.88rem;color:${isSel ? 'var(--brand)' : 'var(--slate-900)'};">${app.escapeHtml(r.month)}</div>
                      <div class="admin-mini-progress-track" style="height:5px;min-width:85px;margin-top:4px;">
                        <div class="admin-mini-progress-fill" style="width:${revBarPct}%;"></div>
                      </div>
                    </td>
                    <td><strong>${r.reservations}</strong> rez.</td>
                    <td><strong style="color:var(--slate-900);">${app.formatPrice(r.revenue)}</strong></td>
                    <td><strong style="color:var(--emerald-600);">${app.formatPrice(r.hostPayout)}</strong></td>
                    <td><strong style="color:#6366f1;">${app.formatPrice(r.commission)}</strong></td>
                    <td>${app.formatPrice(r.aov)}</td>
                    <td>
                      <span style="font-weight:800;color:var(--emerald-600);">+${r.newUsers}</span>
                      ${r.momUserPct !== null ? `<span style="font-size:0.7rem;color:var(--slate-500);margin-left:4px;">(${r.momUserPct >= 0 ? '+' : ''}%${r.momUserPct})</span>` : ''}
                    </td>
                    <td>${formatMomBadge(r.momRevPct)}</td>
                  </tr>
                `;
              }).join('')}
              <tr style="background:var(--slate-50);font-weight:800;border-top:2px solid var(--slate-300);">
                <td>GENEL TOPLAM / ORT.</td>
                <td>${totalPeriodRes} rez.</td>
                <td style="color:var(--brand);">${app.formatPrice(totalPeriodRev)}</td>
                <td style="color:var(--emerald-600);">${app.formatPrice(totalPeriodHostPayout)}</td>
                <td style="color:#6366f1;">${app.formatPrice(totalPeriodComm)}</td>
                <td>${app.formatPrice(avgPeriodAov)}</td>
                <td style="color:var(--emerald-600);">+${totalPeriodNewUsers} üye</td>
                <td>${latestRow ? formatMomBadge(latestRow.momRevPct) : '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  // Kullanıcıya özel detaylı finans & grafik penceresi
  openUserAccountModal(userId) {
    const d = this.state.adminData;
    if (!d) return;
    const summary = this.computeUserFinancialSummaries(d).find(x => Number(x.user.id) === Number(userId));
    if (!summary) return;
    const u = summary.user;
    const modal = document.getElementById('modalContainer');
    if (!modal) return;

    const chartMax = Math.max(summary.hostGross, summary.hostNet, summary.guestSpent, summary.hostCommission, summary.guestRefunded, 1);
    const barRows = [
      { label: 'Ev Sahibi Brüt Ciro', value: summary.hostGross, color: '#ff385c' },
      { label: 'Ev Sahibi Net Hakediş', value: summary.hostNet, color: '#10b981' },
      { label: 'Platform Komisyon Payı', value: summary.hostCommission, color: '#6366f1' },
      { label: 'Misafir Toplam Harcama', value: summary.guestSpent, color: '#3b82f6' },
      { label: 'İade Edilen Tutar', value: summary.guestRefunded + summary.hostRefunded, color: '#f59e0b' }
    ];

    const recentTx = [...summary.hostReservations, ...summary.guestReservations]
      .filter((v, idx, arr) => arr.findIndex(x => x.id === v.id) === idx)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 5);

    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) adminApp.closeModal()">
        <div class="modal-box" style="max-width:660px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <img src="${app.escapeHtml(u.avatar || '')}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid var(--brand);" />
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <h2 style="font-size:1.18rem;font-weight:800;margin:0;">${app.escapeHtml(u.name)}</h2>
                  <span class="role-badge ${u.role}">${this.formatRole(u.role)}</span>
                  <span class="status-pill ${u.status}" style="font-size:0.7rem;">${this.formatUserStatus(u.status)}</span>
                </div>
                <div style="font-size:0.78rem;color:var(--slate-500);margin-top:3px;">
                  #${u.id} · ${app.escapeHtml(u.email)} · 📍 ${app.escapeHtml(u.city || 'Belirtilmedi')}
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="adminApp.closeModal()">✕ Kapat</button>
          </div>

          <!-- 4 Mini Finans KPI -->
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px;">
            <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:10px;">
              <div style="font-size:0.68rem;font-weight:700;color:var(--slate-500);">TOPLAM HACİM</div>
              <div style="font-size:1rem;font-weight:800;color:var(--brand);margin-top:2px;">${app.formatPrice(summary.totalVolume)}</div>
            </div>
            <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:10px;">
              <div style="font-size:0.68rem;font-weight:700;color:var(--slate-500);">NET HAKEDİŞ</div>
              <div style="font-size:1rem;font-weight:800;color:var(--emerald-600);margin-top:2px;">${app.formatPrice(summary.hostNet)}</div>
            </div>
            <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:10px;">
              <div style="font-size:0.68rem;font-weight:700;color:var(--slate-500);">MİSAFİR HARCAMA</div>
              <div style="font-size:1rem;font-weight:800;color:var(--slate-900);margin-top:2px;">${app.formatPrice(summary.guestSpent)}</div>
            </div>
            <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:10px;">
              <div style="font-size:0.68rem;font-weight:700;color:var(--slate-500);">İLAN / İŞLEM</div>
              <div style="font-size:1rem;font-weight:800;color:var(--slate-900);margin-top:2px;">${summary.listingCount} / ${summary.totalTxCount}</div>
            </div>
          </div>

          <!-- Kullanıcı Bazlı Finansal Bar Grafiği -->
          <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;padding:14px;margin-bottom:16px;">
            <div style="font-size:0.76rem;font-weight:800;color:var(--slate-600);text-transform:uppercase;margin-bottom:10px;">
              📊 Hesap Gelir / Harcama Karşılaştırma Grafiği
            </div>
            ${barRows.map(b => {
              const pct = b.value > 0 ? Math.max(4, Math.round((b.value / chartMax) * 100)) : 0;
              return `
                <div class="admin-cat-bar-row">
                  <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:4px;">
                    <span style="color:var(--slate-700);">${b.label}</span>
                    <span style="color:var(--slate-900);">${app.formatPrice(b.value)}</span>
                  </div>
                  <div class="admin-mini-progress-track" style="margin-top:0;height:9px;">
                    <div style="width:${pct}%;height:100%;border-radius:999px;background:${b.color};"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Son İşlemler -->
          <div style="margin-bottom:14px;">
            <div style="font-size:0.78rem;font-weight:800;color:var(--slate-700);margin-bottom:8px;">
              🧾 Son Rezervasyon & Ödeme Hareketleri (${summary.totalTxCount} işlem)
            </div>
            ${recentTx.length === 0 ? `
              <div style="font-size:0.82rem;color:var(--slate-500);padding:10px;background:var(--slate-50);border-radius:10px;">Bu kullanıcıya ait rezervasyon veya ödeme kaydı bulunmuyor.</div>
            ` : `
              <div style="display:flex;flex-direction:column;gap:8px;max-height:190px;overflow-y:auto;">
                ${recentTx.map(r => {
                  const isAsHost = Number(r.hostId) === Number(u.id);
                  return `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border-radius:10px;border:1px solid var(--slate-200);font-size:0.8rem;flex-wrap:wrap;">
                      <div>
                        <span class="role-badge ${isAsHost ? 'host' : 'guest'}" style="font-size:0.65rem;padding:1px 6px;margin-right:6px;">${isAsHost ? 'Ev Sahibi Geliri' : 'Misafir Ödemesi'}</span>
                        <strong>${app.escapeHtml(r.listingTitle)}</strong>
                        <div style="font-size:0.72rem;color:var(--slate-500);margin-top:2px;">${app.escapeHtml(r.reservationCode)} · ${r.checkIn} → ${r.checkOut}</div>
                      </div>
                      <div style="text-align:right;">
                        <div style="font-weight:800;">${app.formatPrice(r.totalPrice)}</div>
                        <span class="status-pill ${r.status}" style="font-size:0.66rem;padding:2px 7px;">${this.formatReservationStatus(r.status)}</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          </div>

          <div style="display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-primary btn-sm" onclick="adminApp.closeModal()">Tamam</button>
          </div>
        </div>
      </div>
    `;
  },

  // ============================================================================
  // SEKME 2: 👥 KULLANICI YÖNETİMİ (Filtreleme + Arama + Sayfalama)
  // ============================================================================
  renderUsersTab(d) {
    const allUsers = d.users || [];
    const f = this.filters.users;
    const q = String(f.search || '').trim().toLocaleLowerCase('tr-TR');

    let filtered = allUsers.filter(u => {
      if (f.status !== 'all' && u.status !== f.status) return false;
      if (f.role === 'admin' && u.role !== 'admin') return false;
      if (f.role === 'user' && u.role === 'admin') return false;
      if (q) {
        const hay = `#${u.id} ${u.name || ''} ${u.email || ''} ${u.city || ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered = filtered.slice();
    if (f.sort === 'newest') filtered.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
    else if (f.sort === 'name_asc') filtered.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'tr-TR'));
    else filtered.sort((a, b) => Number(a.id || 0) - Number(b.id || 0));

    const pageSize = f.pageSize || 8;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const curPage = Math.min(Math.max(1, f.page || 1), totalPages);
    f.page = curPage;
    const startIdx = (curPage - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, filtered.length);
    const paged = filtered.slice(startIdx, endIdx);

    const statusPills = [
      { id: 'all', label: 'Tümü' },
      { id: 'active', label: '✓ Aktif' },
      { id: 'suspended', label: '⏸️ Askıda' },
      { id: 'banned', label: '🚫 Engelli' },
      { id: 'frozen', label: '❄️ Dondurulmuş' }
    ];

    return `
      <div class="panel-card" id="adminSection_users">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 style="font-size:1.15rem;font-weight:800;margin:0;">👥 Kullanıcı Yönetimi (${filtered.length}${filtered.length !== allUsers.length ? ` / ${allUsers.length}` : ''})</h2>
        </div>

        <div class="list-filter-toolbar">
          <div class="list-filter-pills">
            ${statusPills.map(p => `
              <button type="button"
                      class="cat-pill ${f.status === p.id ? 'active' : ''}"
                      style="padding:6px 12px;font-size:0.78rem;"
                      onclick="adminApp.setAdminFilter('users', 'status', '${p.id}')">
                ${p.label}
              </button>
            `).join('')}
          </div>
          <div class="list-filter-inputs">
            <select class="form-control list-filter-select" style="min-width:130px;"
                    onchange="adminApp.setAdminFilter('users', 'role', this.value)">
              <option value="all" ${f.role === 'all' ? 'selected' : ''}>Tüm Roller</option>
              <option value="user" ${f.role === 'user' ? 'selected' : ''}>Kullanıcı</option>
              <option value="admin" ${f.role === 'admin' ? 'selected' : ''}>Yönetici</option>
            </select>
            <input type="text"
                   id="adminUsersSearchInput"
                   class="form-control list-filter-search"
                   placeholder="🔍 Ad, e-posta veya şehir ara..."
                   value="${app.escapeHtml(f.search)}"
                   oninput="adminApp.setAdminFilter('users', 'search', this.value, 'adminUsersSearchInput')" />
            <select class="form-control list-filter-select" style="min-width:135px;"
                    onchange="adminApp.setAdminFilter('users', 'sort', this.value)">
              <option value="id_asc" ${f.sort === 'id_asc' ? 'selected' : ''}>ID (Artan)</option>
              <option value="newest" ${f.sort === 'newest' ? 'selected' : ''}>En Yeni Üyeler</option>
              <option value="name_asc" ${f.sort === 'name_asc' ? 'selected' : ''}>Ad (A → Z)</option>
            </select>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div style="text-align:center;padding:30px 16px;color:var(--slate-500);">
            <div>Seçili filtrelere uygun kullanıcı bulunamadı.</div>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="adminApp.resetAdminFilters('users')">Filtreleri Temizle</button>
          </div>
        ` : `
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID / Kullanıcı</th>
                  <th>E-Posta & Şehir</th>
                  <th>Mevcut Rol</th>
                  <th>Hesap Durumu</th>
                  <th>Rol Değiştir</th>
                  <th>Hesap Denetimi</th>
                </tr>
              </thead>
              <tbody>
                ${paged.map(u => `
                  <tr>
                    <td><strong>#${u.id} ${app.escapeHtml(u.name)}</strong></td>
                    <td>${app.escapeHtml(u.email)} (${app.escapeHtml(u.city || '-')})</td>
                    <td><span class="role-badge ${u.role}">${this.formatRole(u.role)}</span></td>
                    <td>
                      <span class="status-pill ${u.status}">${this.formatUserStatus(u.status)}</span>
                      ${u.status === 'suspended' && u.statusReason ? `
                        <div style="font-size:0.72rem;color:#b45309;margin-top:4px;max-width:240px;line-height:1.35;">
                          ⚠️ <strong>Gerekçe:</strong> ${app.escapeHtml(u.statusReason)}
                        </div>
                      ` : ''}
                      ${u.status === 'banned' ? `
                        <div style="font-size:0.72rem;color:#be123c;margin-top:4px;max-width:240px;line-height:1.35;">
                          🚫 Giriş kapatıldı
                        </div>
                      ` : ''}
                    </td>
                    <td>
                      <select class="form-control" style="padding:5px 8px;font-size:0.78rem;" onchange="adminApp.updateUserRole(${u.id}, this.value)">
                        <option value="user" ${u.role !== 'admin' ? 'selected' : ''}>Kullanıcı</option>
                        <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Yönetici</option>
                      </select>
                    </td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-outline btn-sm" onclick="adminApp.openUserAccountModal(${u.id})">📊 Ciro</button>
                        <button type="button" class="btn btn-outline btn-sm" ${u.status === 'active' ? 'disabled title="Kullanıcı zaten aktif"' : `onclick="adminApp.updateUser(${u.id}, { status: 'active', statusReason: '' })"`}>✓ Aktif</button>
                        <button type="button" class="btn btn-outline btn-sm" ${u.status === 'suspended' ? 'disabled title="Kullanıcı zaten askıda"' : `onclick="adminApp.openSuspendUserModal(${u.id})"`}>⏸️ Askıya Al</button>
                        <button type="button" class="btn btn-danger btn-sm" ${u.status === 'banned' ? 'disabled title="Kullanıcı zaten engelli"' : `onclick="adminApp.updateUser(${u.id}, { status: 'banned', statusReason: 'Hesabınız sistem yöneticisi tarafından kalıcı olarak engellenmiştir. Sisteme erişmek için yeniden kayıt olmanız gerekmektedir.' })"`}>🚫 Engelle</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${this.renderPaginationBar('users', curPage, totalPages, startIdx, endIdx, filtered.length, 'kullanıcı')}
        `}
      </div>
    `;
  },

  // ============================================================================
  // SEKME 3: 🏠 İLAN MODERASYONU (Filtreleme + Arama + Sayfalama)
  // ============================================================================
  renderListingsTab(d) {
    const allListings = d.listings || [];
    const f = this.filters.listings;
    const q = String(f.search || '').trim().toLocaleLowerCase('tr-TR');
    const pendingCount = allListings.filter(l => l.status === 'pending_approval').length;

    let filtered = allListings.filter(l => {
      if (f.status !== 'all' && l.status !== f.status) return false;
      if (f.category !== 'all' && l.propertyType !== f.category) return false;
      if (q) {
        const hay = `#${l.id} ${l.title || ''} ${l.city || ''} ${l.district || ''} ${(l.host && l.host.name) || ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered = filtered.slice();
    if (f.sort === 'price_desc') filtered.sort((a, b) => Number(b.basePrice || 0) - Number(a.basePrice || 0));
    else if (f.sort === 'price_asc') filtered.sort((a, b) => Number(a.basePrice || 0) - Number(b.basePrice || 0));
    else if (f.sort === 'newest') filtered.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
    else {
      const rank = st => (st === 'pending_approval' ? 0 : st === 'rejected' ? 1 : st === 'paused' ? 2 : 3);
      filtered.sort((a, b) => rank(a.status) - rank(b.status) || Number(b.id || 0) - Number(a.id || 0));
    }

    const pageSize = f.pageSize || 8;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const curPage = Math.min(Math.max(1, f.page || 1), totalPages);
    f.page = curPage;
    const startIdx = (curPage - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, filtered.length);
    const paged = filtered.slice(startIdx, endIdx);

    const statusPills = [
      { id: 'all', label: 'Tümü' },
      { id: 'pending_approval', label: `⏳ Onay Bekleyen (${pendingCount})` },
      { id: 'active', label: '✅ Yayında' },
      { id: 'rejected', label: '✕ Reddedilen' },
      { id: 'paused', label: '⏸️ Pasif' }
    ];

    return `
      <div class="panel-card" id="adminSection_listings">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 style="font-size:1.15rem;font-weight:800;margin:0;">🏠 İlan Moderasyonu (${filtered.length}${filtered.length !== allListings.length ? ` / ${allListings.length}` : ''})</h2>
        </div>

        <div class="list-filter-toolbar">
          <div class="list-filter-pills">
            ${statusPills.map(p => `
              <button type="button"
                      class="cat-pill ${f.status === p.id ? 'active' : ''}"
                      style="padding:6px 12px;font-size:0.78rem;"
                      onclick="adminApp.setAdminFilter('listings', 'status', '${p.id}')">
                ${p.label}
              </button>
            `).join('')}
          </div>
          <div class="list-filter-inputs">
            <select class="form-control list-filter-select" style="min-width:140px;"
                    onchange="adminApp.setAdminFilter('listings', 'category', this.value)">
              <option value="all" ${f.category === 'all' ? 'selected' : ''}>Tüm Mülk Tipleri</option>
              <option value="villa" ${f.category === 'villa' ? 'selected' : ''}>Müstakil Villa</option>
              <option value="otel_odasi" ${f.category === 'otel_odasi' ? 'selected' : ''}>Butik Otel Odası</option>
              <option value="daire" ${f.category === 'daire' ? 'selected' : ''}>Rezidans & Daire</option>
              <option value="bungalov" ${f.category === 'bungalov' ? 'selected' : ''}>Doğa & Bungalov</option>
              <option value="paylasimli_oda" ${f.category === 'paylasimli_oda' ? 'selected' : ''}>Paylaşımlı Oda</option>
            </select>
            <input type="text"
                   id="adminListingsSearchInput"
                   class="form-control list-filter-search"
                   placeholder="🔍 İlan, şehir veya ev sahibi ara..."
                   value="${app.escapeHtml(f.search)}"
                   oninput="adminApp.setAdminFilter('listings', 'search', this.value, 'adminListingsSearchInput')" />
            <select class="form-control list-filter-select" style="min-width:155px;"
                    onchange="adminApp.setAdminFilter('listings', 'sort', this.value)">
              <option value="pending_first" ${f.sort === 'pending_first' ? 'selected' : ''}>Onay Bekleyenler Önce</option>
              <option value="newest" ${f.sort === 'newest' ? 'selected' : ''}>En Yeni İlanlar</option>
              <option value="price_desc" ${f.sort === 'price_desc' ? 'selected' : ''}>Fiyat: Yüksek → Düşük</option>
              <option value="price_asc" ${f.sort === 'price_asc' ? 'selected' : ''}>Fiyat: Düşük → Yüksek</option>
            </select>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div style="text-align:center;padding:30px 16px;color:var(--slate-500);">
            <div>Seçili filtrelere uygun ilan bulunamadı.</div>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="adminApp.resetAdminFilters('listings')">Filtreleri Temizle</button>
          </div>
        ` : `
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
                ${paged.map(l => `
                  <tr>
                    <td>
                      <strong>#${l.id} ${app.escapeHtml(l.title)}</strong><br/>
                      ${l.moderationNote ? `
                        <span style="display:inline-block;margin-top:3px;font-size:0.74rem;color:${l.status === 'rejected' ? '#be123c' : 'var(--slate-500)'};font-weight:${l.status === 'rejected' ? '600' : '400'};">
                          ${l.status === 'rejected' ? '⚠️ Red Gerekçesi: ' : ''}${app.escapeHtml(l.moderationNote)}
                        </span>
                      ` : ''}
                    </td>
                    <td>${app.escapeHtml(l.host ? l.host.name : '')}</td>
                    <td>${app.escapeHtml(l.district)}, ${app.escapeHtml(l.city)} • <strong>${app.formatPrice(l.basePrice)}</strong></td>
                    <td><span class="status-pill ${l.status}">${this.formatListingStatus(l.status)}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-success btn-sm" ${l.status === 'active' ? 'disabled title="İlan zaten yayında (aktif)"' : `onclick="adminApp.moderateListing(${l.id}, 'active', 'Yönetici tarafından incelendi ve yayına alındı.')"`}>✓ Onayla</button>
                        <button type="button" class="btn btn-outline btn-sm" style="border-color:#fda4af;color:#be123c;" ${l.status === 'rejected' ? 'disabled title="İlan zaten reddedildi / yayından çıkartıldı"' : `onclick="adminApp.openRejectListingModal(${l.id})"`}>✕ Reddet</button>
                        <button type="button" class="btn btn-danger btn-sm" onclick="adminApp.deleteListing(${l.id})">🗑️ Sil</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${this.renderPaginationBar('listings', curPage, totalPages, startIdx, endIdx, filtered.length, 'ilan')}
        `}
      </div>
    `;
  },

  // ============================================================================
  // SEKME 4: 📅 REZERVASYON DENETİMİ (Filtreleme + Arama + Sayfalama)
  // ============================================================================
  renderReservationsTab(d) {
    const allRes = d.reservations || [];
    const f = this.filters.reservations;
    const q = String(f.search || '').trim().toLocaleLowerCase('tr-TR');

    let filtered = allRes.filter(r => {
      if (f.status !== 'all' && r.status !== f.status) return false;
      if (q) {
        const hay = `${r.reservationCode || ''} ${r.listingTitle || ''} ${r.guestName || ''} ${r.hostName || ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered = filtered.slice();
    if (f.sort === 'price_desc') filtered.sort((a, b) => Number(b.totalPrice || 0) - Number(a.totalPrice || 0));
    else if (f.sort === 'price_asc') filtered.sort((a, b) => Number(a.totalPrice || 0) - Number(b.totalPrice || 0));
    else if (f.sort === 'checkin_asc') filtered.sort((a, b) => String(a.checkIn || '').localeCompare(String(b.checkIn || '')));
    else filtered.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || Number(b.id || 0) - Number(a.id || 0));

    const pageSize = f.pageSize || 8;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const curPage = Math.min(Math.max(1, f.page || 1), totalPages);
    f.page = curPage;
    const startIdx = (curPage - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, filtered.length);
    const paged = filtered.slice(startIdx, endIdx);

    const statusPills = [
      { id: 'all', label: 'Tümü' },
      { id: 'confirmed', label: '✅ Onaylandı' },
      { id: 'pending', label: '⏳ Bekliyor' },
      { id: 'completed', label: '🏁 Tamamlandı' },
      { id: 'cancelled', label: '✕ İptal' },
      { id: 'disputed', label: '⚠️ Anlaşmazlık' }
    ];

    return `
      <div class="panel-card" id="adminSection_reservations">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 style="font-size:1.15rem;font-weight:800;margin:0;">📅 Rezervasyon Denetimi (${filtered.length}${filtered.length !== allRes.length ? ` / ${allRes.length}` : ''})</h2>
        </div>

        <div class="list-filter-toolbar">
          <div class="list-filter-pills">
            ${statusPills.map(p => `
              <button type="button"
                      class="cat-pill ${f.status === p.id ? 'active' : ''}"
                      style="padding:6px 12px;font-size:0.78rem;"
                      onclick="adminApp.setAdminFilter('reservations', 'status', '${p.id}')">
                ${p.label}
              </button>
            `).join('')}
          </div>
          <div class="list-filter-inputs">
            <input type="text"
                   id="adminResSearchInput"
                   class="form-control list-filter-search"
                   placeholder="🔍 Kod, ilan, misafir veya ev sahibi..."
                   value="${app.escapeHtml(f.search)}"
                   oninput="adminApp.setAdminFilter('reservations', 'search', this.value, 'adminResSearchInput')" />
            <select class="form-control list-filter-select"
                    onchange="adminApp.setAdminFilter('reservations', 'sort', this.value)">
              <option value="newest" ${f.sort === 'newest' ? 'selected' : ''}>En Yeni</option>
              <option value="checkin_asc" ${f.sort === 'checkin_asc' ? 'selected' : ''}>Giriş Tarihi</option>
              <option value="price_desc" ${f.sort === 'price_desc' ? 'selected' : ''}>Tutar: Yüksek → Düşük</option>
              <option value="price_asc" ${f.sort === 'price_asc' ? 'selected' : ''}>Tutar: Düşük → Yüksek</option>
            </select>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div style="text-align:center;padding:30px 16px;color:var(--slate-500);">
            <div>Seçili filtrelere uygun rezervasyon bulunamadı.</div>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="adminApp.resetAdminFilters('reservations')">Filtreleri Temizle</button>
          </div>
        ` : `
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
                ${paged.map(r => `
                  <tr>
                    <td><strong>${app.escapeHtml(r.reservationCode)}</strong></td>
                    <td>${app.escapeHtml(r.listingTitle)}</td>
                    <td>${app.escapeHtml(r.guestName)} → ${app.escapeHtml(r.hostName)}</td>
                    <td>${r.checkIn} / ${r.checkOut}</td>
                    <td><strong>${app.formatPrice(r.totalPrice)}</strong></td>
                    <td><span class="status-pill ${r.status}">${this.formatReservationStatus(r.status)}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        <button type="button" class="btn btn-outline btn-sm" ${(r.status === 'confirmed' || r.status === 'completed') ? 'disabled title="Rezervasyon zaten onaylı/tamamlandı"' : `onclick="adminApp.updateReservation(${r.id}, 'confirmed')"`}>✓ Onayla</button>
                        <button type="button" class="btn btn-outline btn-sm" ${(r.status === 'completed' || r.status === 'cancelled') ? 'disabled title="Bu durumda tamamlanamaz"' : `onclick="adminApp.updateReservation(${r.id}, 'completed')"`}>🏁 Tamamla</button>
                        <button type="button" class="btn btn-danger btn-sm" ${r.status === 'cancelled' ? 'disabled title="Rezervasyon zaten iptal edildi"' : `onclick="adminApp.updateReservation(${r.id}, 'cancelled', 'Yönetici anlaşmazlık müdahalesi ile %100 iadeli iptal edildi.')"`}>⚖️ İadeli İptal</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${this.renderPaginationBar('reservations', curPage, totalPages, startIdx, endIdx, filtered.length, 'rezervasyon')}
        `}
      </div>
    `;
  },

  // ============================================================================
  // SEKME 5: 🚩 YORUM & ŞİKAYET MODERASYONU (7 Kriter Yıldız Filtresi + Otomatik İhtar & Kaldırma)
  // ============================================================================
  REVIEW_CRITERIA_LIST: [
    { key: 'overallRating', short: 'Genel', icon: '★', label: 'Tüm Kriterler (Genel)' },
    { key: 'cleanlinessRating', short: 'Temizlik', icon: '✨', label: '✨ Temizlik' },
    { key: 'locationRating', short: 'Konum', icon: '📍', label: '📍 Konum' },
    { key: 'communicationRating', short: 'İletişim', icon: '💬', label: '💬 İletişim' },
    { key: 'accuracyRating', short: 'Doğruluk', icon: '✅', label: '✅ Doğruluk' },
    { key: 'checkinRating', short: 'Giriş', icon: '🔑', label: '🔑 Giriş Kolaylığı' },
    { key: 'valueRating', short: 'Fiyat/Perf', icon: '💎', label: '💎 Fiyat / Performans' },
    { key: 'safetyRating', short: 'Güvenlik', icon: '🛡️', label: '🛡️ Güvenlik' }
  ],

  getReviewCriterionScore(rv, criterionKey) {
    if (!rv) return 5;
    if (!criterionKey || criterionKey === 'overall' || criterionKey === 'overallRating') {
      return Number(rv.overallRating || 0);
    }
    const val = rv[criterionKey];
    return val !== undefined && val !== null ? Number(val) : Number(rv.overallRating || 5);
  },

  renderReviewsTab(d) {
    const allReviews = d.reviews || [];
    const allListings = d.listings || [];
    const f = this.filters.reviews;
    const q = String(f.search || '').trim().toLocaleLowerCase('tr-TR');
    const selectedCriterion = f.criterion || 'overall';
    const selectedStarRange = f.starRange || 'all';

    // İlan bazlı kriter ortalamalarını hesapla (< 2.5 yıldız risk takibi)
    const reviewsByListing = new Map();
    allReviews.filter(rv => rv.status !== 'removed').forEach(rv => {
      const lid = Number(rv.listingId);
      if (!reviewsByListing.has(lid)) reviewsByListing.set(lid, []);
      reviewsByListing.get(lid).push(rv);
    });

    const atRiskListings = [];
    reviewsByListing.forEach((revs, lid) => {
      const l = allListings.find(item => Number(item.id) === lid);
      if (!l) return;
      const lowList = [];
      this.REVIEW_CRITERIA_LIST.forEach(c => {
        const avg = Number((revs.reduce((s, rv) => s + this.getReviewCriterionScore(rv, c.key), 0) / revs.length).toFixed(2));
        if (avg < 2.5) lowList.push({ label: c.short, avg });
      });
      const hasSingleCritical = revs.some(rv => Number(rv.overallRating || 5) < 2.5);
      if (lowList.length > 0 || hasSingleCritical || Number(l.warningCount || 0) > 0) {
        atRiskListings.push({
          listing: l,
          lowList,
          reviewCount: revs.length,
          criticalReviews: revs.filter(rv => Number(rv.overallRating || 5) < 2.5).length
        });
      }
    });

    let filtered = allReviews.filter(rv => {
      if (f.status !== 'all' && rv.status !== f.status) return false;

      const score = this.getReviewCriterionScore(rv, selectedCriterion);
      if (selectedStarRange === 'under_2_5' && !(score < 2.5)) return false;
      else if (selectedStarRange === 'under_3' && !(score <= 3.0)) return false;
      else if (selectedStarRange === 'mid_3_4' && !(score >= 3.0 && score <= 4.0)) return false;
      else if (selectedStarRange === 'high_4_5' && !(score >= 4.5)) return false;
      else if (['1', '2', '3', '4', '5'].includes(selectedStarRange)) {
        const target = Number(selectedStarRange);
        if (Math.round(score) !== target) return false;
      }

      if (q) {
        const hay = `${rv.listingTitle || ''} ${rv.guestName || ''} ${rv.comment || ''} ${rv.reportReason || ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered = filtered.slice();
    if (f.sort === 'rating_asc') filtered.sort((a, b) => this.getReviewCriterionScore(a, selectedCriterion) - this.getReviewCriterionScore(b, selectedCriterion));
    else if (f.sort === 'rating_desc') filtered.sort((a, b) => this.getReviewCriterionScore(b, selectedCriterion) - this.getReviewCriterionScore(a, selectedCriterion));
    else if (f.sort === 'newest') filtered.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    else filtered.sort((a, b) => (a.status === 'flagged' ? 0 : 1) - (b.status === 'flagged' ? 0 : 1) || Number(a.overallRating || 5) - Number(b.overallRating || 5));

    const pageSize = f.pageSize || 8;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const curPage = Math.min(Math.max(1, f.page || 1), totalPages);
    f.page = curPage;
    const startIdx = (curPage - 1) * pageSize;
    const endIdx = Math.min(startIdx + pageSize, filtered.length);
    const paged = filtered.slice(startIdx, endIdx);

    const statusPills = [
      { id: 'all', label: 'Tümü' },
      { id: 'flagged', label: '🚩 Şikayetli' },
      { id: 'approved', label: '✓ Onaylı' }
    ];

    const subCriteria = this.REVIEW_CRITERIA_LIST.filter(c => c.key !== 'overallRating');

    return `
      <!-- OTOMATİK KALİTE DENETİMİ & İHTAR PANELİ (< 2.5 ★) -->
      <div class="panel-card" style="margin-bottom:18px;border:1px solid rgba(225,29,72,0.22);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <h3 style="font-size:1.02rem;font-weight:800;margin:0;color:var(--slate-900);">
              🛡️ Otomatik Kalite Denetimi & İhtar Motoru (< 2,5 ★ Eşiği)
            </h3>
            <p style="font-size:0.78rem;color:var(--slate-500);margin:3px 0 0;">
              Yorum puanı <strong>2,5 yıldızın altına</strong> düşen ilanların ev sahiplerine <strong>otomatik ihtar</strong> gider; aynı düşük puanlı şikayetler tekrarlandığında ilan sistem tarafından <strong>otomatik yayından kaldırılır</strong>.
            </p>
          </div>
          <span class="status-pill ${atRiskListings.length > 0 ? 'flagged' : 'active'}" style="font-size:0.74rem;">
            ${atRiskListings.length > 0 ? `⚠️ ${atRiskListings.length} İlan İnceleme / İhtar Kapsamında` : '✓ Tüm İlanlar Kalite Eşiği Üzerinde'}
          </span>
        </div>

        ${atRiskListings.length > 0 ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${atRiskListings.map(item => {
              const l = item.listing;
              const wc = Number(l.warningCount || 0);
              const isRemoved = l.status === 'rejected';
              return `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;background:var(--slate-50);border:1px solid ${isRemoved ? 'rgba(225,29,72,0.35)' : 'var(--slate-200)'};flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:800;font-size:0.86rem;color:var(--slate-900);">
                      🏠 ${app.escapeHtml(l.title)}
                      <span class="status-pill ${isRemoved ? 'cancelled' : (wc > 0 ? 'pending' : 'flagged')}" style="margin-left:6px;font-size:0.68rem;">
                        ${isRemoved ? `🚫 Otomatik Kaldırıldı (${wc}. İhlal)` : (wc > 0 ? `⚠️ ${wc}. İhtar Gönderildi` : '🚨 Düşük Yıldız Tespit Edildi')}
                      </span>
                    </div>
                    <div style="font-size:0.75rem;color:var(--slate-600);margin-top:3px;">
                      Ev Sahibi: <strong>${app.escapeHtml((l.host && l.host.name) || 'Ev Sahibi')}</strong>
                      ${item.lowList.length > 0 ? ` · Düşük Kriterler: <strong style="color:#e11d48;">${item.lowList.map(x => `${x.label} (${x.avg} ★)`).join(', ')}</strong>` : ` · Kritik Düşük Yorum: <strong style="color:#e11d48;">${item.criticalReviews} adet</strong>`}
                    </div>
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                    ${!isRemoved ? `
                      <button type="button" class="btn btn-dark btn-sm" onclick="adminApp.openListingQualityActionModal(${l.id}, 'warn')">
                        ⚠️ Ev Sahibine İhtar Gönder
                      </button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="adminApp.openListingQualityActionModal(${l.id}, 'remove')">
                        🚫 İlanı Kaldır
                      </button>
                    ` : `
                      <button type="button" class="btn btn-danger btn-sm" disabled title="Bu ilan zaten yayından kaldırıldı">🚫 İlan Kaldırıldı</button>
                      <button type="button" class="btn btn-outline btn-sm" onclick="adminApp.moderateListing(${l.id}, 'active', 'Ev sahibi iyileştirmeleri doğrulandı, yeniden yayına alındı.')">✓ Yeniden Yayına Al</button>
                    `}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>

      <div class="panel-card" id="adminSection_reviews">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 style="font-size:1.15rem;font-weight:800;margin:0;">🚩 Yorum ve Şikayet Moderasyonu (${filtered.length}${filtered.length !== allReviews.length ? ` / ${allReviews.length}` : ''})</h2>
        </div>

        <div class="list-filter-toolbar">
          <div class="list-filter-pills">
            ${statusPills.map(p => `
              <button type="button"
                      class="cat-pill ${f.status === p.id ? 'active' : ''}"
                      style="padding:6px 12px;font-size:0.78rem;"
                      onclick="adminApp.setAdminFilter('reviews', 'status', '${p.id}')">
                ${p.label}
              </button>
            `).join('')}
          </div>
          <div class="list-filter-inputs">
            <select class="form-control list-filter-select" style="min-width:170px;"
                    title="Puan Kriterine Göre Filtrele"
                    onchange="adminApp.setAdminFilter('reviews', 'criterion', this.value)">
              ${this.REVIEW_CRITERIA_LIST.map(c => `
                <option value="${c.key === 'overallRating' ? 'overall' : c.key}" ${(selectedCriterion === c.key || (selectedCriterion === 'overall' && c.key === 'overallRating')) ? 'selected' : ''}>${c.label}</option>
              `).join('')}
            </select>
            <select class="form-control list-filter-select" style="min-width:165px;"
                    title="Yıldız Aralığına Göre Filtrele"
                    onchange="adminApp.setAdminFilter('reviews', 'starRange', this.value)">
              <option value="all" ${selectedStarRange === 'all' ? 'selected' : ''}>Tüm Yıldızlar</option>
              <option value="under_2_5" ${selectedStarRange === 'under_2_5' ? 'selected' : ''}>🚨 2,5 ★ Altı (İhtar Riski)</option>
              <option value="under_3" ${selectedStarRange === 'under_3' ? 'selected' : ''}>⚠️ 3,0 ★ ve Altı</option>
              <option value="mid_3_4" ${selectedStarRange === 'mid_3_4' ? 'selected' : ''}>⭐ 3,0 – 4,0 ★</option>
              <option value="high_4_5" ${selectedStarRange === 'high_4_5' ? 'selected' : ''}>🌟 4,5 ★ ve Üzeri</option>
              <option value="1" ${selectedStarRange === '1' ? 'selected' : ''}>1 ★ (Çok Düşük)</option>
              <option value="2" ${selectedStarRange === '2' ? 'selected' : ''}>2 ★ (Düşük)</option>
              <option value="3" ${selectedStarRange === '3' ? 'selected' : ''}>3 ★ (Orta)</option>
              <option value="4" ${selectedStarRange === '4' ? 'selected' : ''}>4 ★ (İyi)</option>
              <option value="5" ${selectedStarRange === '5' ? 'selected' : ''}>5 ★ (Mükemmel)</option>
            </select>
            <input type="text"
                   id="adminReviewsSearchInput"
                   class="form-control list-filter-search"
                   placeholder="🔍 İlan, misafir veya yorum ara..."
                   value="${app.escapeHtml(f.search)}"
                   oninput="adminApp.setAdminFilter('reviews', 'search', this.value, 'adminReviewsSearchInput')" />
            <select class="form-control list-filter-select" style="min-width:145px;"
                    onchange="adminApp.setAdminFilter('reviews', 'sort', this.value)">
              <option value="flagged_first" ${f.sort === 'flagged_first' ? 'selected' : ''}>Şikayetler Önce</option>
              <option value="rating_asc" ${f.sort === 'rating_asc' ? 'selected' : ''}>Puan: Düşük → Yüksek</option>
              <option value="rating_desc" ${f.sort === 'rating_desc' ? 'selected' : ''}>Puan: Yüksek → Düşük</option>
              <option value="newest" ${f.sort === 'newest' ? 'selected' : ''}>En Yeni</option>
            </select>
          </div>
        </div>

        ${filtered.length === 0 ? `
          <div style="text-align:center;padding:30px 16px;color:var(--slate-500);">
            <div>Seçili kriter ve yıldız filtrelerine uygun yorum bulunamadı.</div>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="adminApp.resetAdminFilters('reviews')">Filtreleri Temizle</button>
          </div>
        ` : `
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>İlan & Misafir</th>
                  <th>7 Kriter Yıldız Puanı</th>
                  <th>Yorum Metni & Şikayet Nedeni</th>
                  <th>Durum</th>
                  <th>Moderasyon Kararı</th>
                </tr>
              </thead>
              <tbody>
                ${paged.map(rv => {
                  const overall = Number(rv.overallRating || 0);
                  const isCrit = overall < 2.5;
                  return `
                  <tr>
                    <td>
                      <strong>${app.escapeHtml(rv.listingTitle)}</strong><br/>
                      <span style="font-size:0.75rem;color:var(--slate-500);">${app.escapeHtml(rv.guestName)}</span>
                    </td>
                    <td style="min-width:215px;">
                      <div style="font-weight:800;font-size:0.94rem;color:${isCrit ? '#e11d48' : 'var(--slate-900)'};margin-bottom:5px;">
                        ★ ${overall.toFixed(1)} ${isCrit ? `<span style="font-size:0.68rem;background:rgba(225,29,72,0.12);color:#e11d48;padding:2px 6px;border-radius:6px;margin-left:4px;">Düşük</span>` : ''}
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:4px;">
                        ${subCriteria.map(c => {
                          const val = this.getReviewCriterionScore(rv, c.key);
                          const low = val < 2.5;
                          const isSelectedCrit = selectedCriterion === c.key;
                          return `
                            <span style="font-size:0.67rem;font-weight:700;padding:2px 6px;border-radius:6px;background:${low ? 'rgba(225,29,72,0.12)' : (isSelectedCrit ? 'rgba(99,102,241,0.16)' : 'var(--slate-100)')};color:${low ? '#be123c' : (isSelectedCrit ? '#4f46e5' : 'var(--slate-600)')};border:1px solid ${low ? 'rgba(225,29,72,0.3)' : (isSelectedCrit ? 'rgba(99,102,241,0.4)' : 'transparent')};">
                              ${c.short}: ${val}
                            </span>
                          `;
                        }).join('')}
                      </div>
                    </td>
                    <td>
                      <div>${app.escapeHtml(rv.comment)}</div>
                      ${rv.reportReason ? `<div style="font-size:0.75rem;color:var(--rose-600);font-weight:700;margin-top:4px;">🚩 Rapor: ${app.escapeHtml(rv.reportReason)}</div>` : ''}
                    </td>
                    <td><span class="status-pill ${rv.status}">${rv.status === 'flagged' ? '🚩 ŞİKAYET EDİLDİ' : (rv.status === 'removed' ? '🗑️ KALDIRILDI' : '✓ ONAYLI')}</span></td>
                    <td>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-success btn-sm" ${rv.status === 'approved' ? 'disabled title="Yorum zaten onaylı"' : `onclick="adminApp.moderateReview(${rv.id}, 'approved')"`}>✓ Onayla</button>
                        <button type="button" class="btn btn-danger btn-sm" ${rv.status === 'removed' ? 'disabled title="Yorum zaten kaldırıldı"' : `onclick="adminApp.moderateReview(${rv.id}, 'removed')"`}>🗑️ Kaldır</button>
                      </div>
                    </td>
                  </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
          ${this.renderPaginationBar('reviews', curPage, totalPages, startIdx, endIdx, filtered.length, 'yorum')}
        `}
      </div>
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

  async updateUserRole(userId, roleChoice) {
    const targetRole = roleChoice === 'admin' ? 'admin' : 'guest';
    await this.updateUser(userId, { role: targetRole });
  },

  QUALITY_ACTION_REASONS: [
    { id: 'cleanliness', icon: '✨', text: 'Temizlik ve hijyen standartlarının yetersiz olması (< 2,5 ★)' },
    { id: 'accuracy', icon: '✅', text: 'İlan fotoğrafları veya açıklamalarının gerçeği yansıtmaması' },
    { id: 'location', icon: '📍', text: 'Konum / çevre bilgilerinin misafir beklentisiyle uyuşmaması' },
    { id: 'communication', icon: '💬', text: 'Ev sahibi iletişiminin yetersiz olması veya geç yanıt verilmesi' },
    { id: 'checkin', icon: '🔑', text: 'Giriş / anahtar teslim sürecinde misafir mağduriyeti yaşanması' },
    { id: 'value', icon: '💎', text: 'Fiyat / performans dengesizliği ve yanıltıcı ek ücretlendirme' },
    { id: 'safety', icon: '🛡️', text: 'Güvenlik, kilit veya tesis kurallarında ciddi eksiklik tespiti' },
    { id: 'repeat', icon: '🔁', text: 'Tekrarlanan düşük puanlı misafir şikayetlerinin giderilmemesi' }
  ],

  openListingQualityActionModal(listingId, actionType = 'warn') {
    const d = this.state.adminData;
    const listing = d && d.listings ? d.listings.find(item => Number(item.id) === Number(listingId)) : null;
    const modal = document.getElementById('modalContainer');
    if (!modal || !listing) return;

    const isRemove = actionType === 'remove';
    const wc = Number(listing.warningCount || 0);
    const hostName = (listing.host && listing.host.name) || listing.hostName || 'Ev Sahibi';
    const accent = isRemove ? '#e11d48' : '#d97706';

    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) adminApp.closeModal()">
        <div class="modal-box" style="max-width:590px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="font-size:1.18rem;font-weight:800;color:${accent};margin:0;">
                ${isRemove ? '🚫 İlanı Yayından Kaldır (Gerekçeli)' : '⚠️ Ev Sahibine Resmi İhtar Gönder'}
              </h3>
              <div style="font-size:0.8rem;color:var(--slate-500);margin-top:3px;">
                <strong>${app.escapeHtml(listing.title)}</strong> · Ev Sahibi: <strong>${app.escapeHtml(hostName)}</strong>${wc > 0 ? ` · Mevcut İhtar: ${wc}` : ''}
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="adminApp.closeModal()">✕ Kapat</button>
          </div>

          <div style="font-size:0.78rem;padding:10px 12px;border-radius:10px;margin-bottom:14px;background:${isRemove ? 'rgba(225,29,72,0.08)' : 'rgba(245,158,11,0.1)'};border:1px solid ${isRemove ? 'rgba(225,29,72,0.28)' : 'rgba(245,158,11,0.35)'};color:var(--slate-700);">
            📢 <strong>Ev Sahibi Giriş Ekranı Bildirimi:</strong> İşaretlediğiniz gerekçeler ve yönetici notunuz, ev sahibi sisteme giriş yaptığında doğrudan ekranında uyarı penceresi olarak görüntülenecektir.
          </div>

          <form onsubmit="event.preventDefault(); adminApp.submitListingQualityAction(${listing.id}, '${isRemove ? 'remove' : 'warn'}', this)">
            <div class="form-group" style="margin-bottom:12px;">
              <label style="font-weight:800;margin-bottom:6px;display:block;">
                ${isRemove ? 'İlanı Yayından Kaldırma Gerekçeleri (Birden fazla işaretleyebilirsiniz)' : 'İhtar Gerekçeleri (Birden fazla işaretleyebilirsiniz)'}
              </label>
              <div style="display:flex;flex-direction:column;gap:7px;max-height:260px;overflow-y:auto;padding-right:4px;">
                ${this.QUALITY_ACTION_REASONS.map((r, idx) => `
                  <label style="display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--slate-200);border-radius:10px;cursor:pointer;background:var(--slate-50);font-size:0.82rem;font-weight:600;color:var(--slate-800);">
                    <input type="checkbox" name="qualityReason" value="${app.escapeHtml(r.text)}" ${idx === 0 || (isRemove && r.id === 'repeat') ? 'checked' : ''} style="accent-color:${accent};width:16px;height:16px;flex-shrink:0;" />
                    <span>${r.icon} ${app.escapeHtml(r.text)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div class="form-group" style="margin-bottom:14px;">
              <label style="font-weight:700;">Ek Yönetici Açıklaması / Talimat (Opsiyonel)</label>
              <textarea name="customNote" rows="2" class="form-control" placeholder="${isRemove ? 'Örn: Belirtilen eksiklikleri giderip fotoğrafları güncelledikten sonra ilanınızı yeniden onaya gönderebilirsiniz.' : 'Örn: Lütfen 48 saat içinde temizlik ve giriş sürecini iyileştiriniz; aksi halde ilan yayından kaldırılacaktır.'}"></textarea>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;padding-top:12px;border-top:1px solid var(--slate-200);">
              <button type="button" class="btn btn-outline" onclick="adminApp.closeModal()">Vazgeç</button>
              <button type="submit" class="btn ${isRemove ? 'btn-danger' : 'btn-dark'}" style="${isRemove ? '' : 'background:#d97706;border-color:#d97706;color:#fff;'}">
                ${isRemove ? '🚫 Gerekçelerle İlanı Kaldır ve Bildir' : '⚠️ Gerekçeli İhtar Gönder'}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async submitListingQualityAction(listingId, actionType, form) {
    const fd = new FormData(form);
    const reasons = fd.getAll('qualityReason').map(x => String(x || '').trim()).filter(Boolean);
    const customNote = String(fd.get('customNote') || '').trim();
    if (reasons.length === 0 && !customNote) {
      app.toast('Lütfen en az bir gerekçe işaretleyin veya ek açıklama yazın.', 'error');
      return;
    }
    this.closeModal();
    try {
      const res = await app.api(`/api/admin/listings/${listingId}/quality-action`, {
        method: 'POST',
        body: JSON.stringify({
          action: actionType === 'remove' ? 'remove' : 'warn',
          reasons,
          customNote
        })
      });
      app.toast(res.message, 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
  },

  async enforceListingQuality(listingId) {
    try {
      const res = await app.api(`/api/admin/listings/${listingId}/quality-check`, {
        method: 'POST',
        body: JSON.stringify({})
      });
      app.toast(res.message, 'success');
      await this.loadDashboard();
      this.render();
    } catch (err) {
      app.toast(err.message, 'error');
    }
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
