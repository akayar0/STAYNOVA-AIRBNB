// MODÜL 5: ÖDEME YÖNETİMİ MODÜLÜ (3D Kredi Kartı Simülatörü, Taksit, Ödeme Durum Takibi, E-Arşiv Fatura/Dekont, Ev Sahibi Net Kazanç)
Object.assign(app, {
  fillIyzicoTestCard(cardNumber, expiry, cvv) {
    const numEl = document.getElementById('iyzCardNumberInput');
    const expEl = document.getElementById('iyzExpiryInput');
    const cvvEl = document.getElementById('iyzCvvInput');
    const numPrev = document.getElementById('ccPreviewNumber');
    const expPrev = document.getElementById('ccPreviewExp');
    if (numEl) numEl.value = cardNumber;
    if (expEl) expEl.value = expiry;
    if (cvvEl) cvvEl.value = cvv;
    if (numPrev) numPrev.textContent = cardNumber;
    if (expPrev) expPrev.textContent = expiry;
  },

  async checkIyzicoSandboxStatus() {
    const badge = document.getElementById('iyzicoLiveBadge');
    if (!badge) return;
    if (typeof window === 'undefined' || window.location.protocol === 'file:') {
      badge.innerHTML = '🟡 iyzico Yerel Test Modu (Canlı Sandbox için localhost:3000 veya Vercel üzerinden açın)';
      badge.style.background = 'rgba(245, 158, 11, 0.14)';
      badge.style.color = '#b45309';
      badge.style.borderColor = 'rgba(245, 158, 11, 0.35)';
      return;
    }
    try {
      const res = await fetch('/api/iyzico/status', { cache: 'no-store' });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const data = await res.json();
        if (data && data.configured) {
          badge.innerHTML = '🟢 iyzico Sandbox API Bağlı · Gerçek Test Provizyonu Aktif';
          badge.style.background = 'rgba(16, 185, 129, 0.14)';
          badge.style.color = '#047857';
          badge.style.borderColor = 'rgba(16, 185, 129, 0.35)';
          return;
        }
      }
    } catch (_) {}
    badge.innerHTML = '🟡 iyzico Demo Simülasyonu (API anahtarı env ayarı bekleniyor)';
    badge.style.background = 'rgba(245, 158, 11, 0.14)';
    badge.style.color = '#b45309';
    badge.style.borderColor = 'rgba(245, 158, 11, 0.35)';
  },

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
    if (Number(l.hostId) === Number(this.state.user.id)) {
      this.toast('Kendi ilanınıza rezervasyon yapamazsınız.', 'error');
      return;
    }

    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:600px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:10px;">
            <div>
              <h2 style="font-size:1.22rem;font-weight:800;margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span>🔒 iyzico Güvenli Ödeme</span>
                <span style="font-size:0.7rem;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(30,100,255,0.12);color:#1d4ed8;letter-spacing:0.03em;">SANDBOX</span>
              </h2>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="app.closeModal()">✕ Kapat</button>
          </div>

          <div id="iyzicoLiveBadge" style="font-size:0.76rem;font-weight:700;padding:7px 12px;border-radius:10px;margin-bottom:14px;background:var(--slate-100);color:var(--slate-600);border:1px solid var(--slate-200);">
            ⏳ iyzico Sandbox bağlantısı kontrol ediliyor...
          </div>

          <div class="credit-card-visual" style="background:linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #2563eb 100%);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div class="cc-chip"></div>
              <span style="font-weight:800;font-size:0.86rem;letter-spacing:0.03em;">iyzico SANDBOX • 256-BIT SSL</span>
            </div>
            <div class="cc-number" id="ccPreviewNumber">5526 0800 0000 0006</div>
            <div class="cc-bottom">
              <div>
                <div style="opacity:0.7;font-size:0.65rem;">KART SAHİBİ</div>
                <div id="ccPreviewHolder" style="font-weight:700;">${this.escapeHtml(this.state.user.name.toUpperCase())}</div>
              </div>
              <div>
                <div style="opacity:0.7;font-size:0.65rem;">SKT</div>
                <div id="ccPreviewExp" style="font-weight:700;">12/30</div>
              </div>
            </div>
          </div>

          <!-- Resmi iyzico Sandbox Hızlı Test Kartları -->
          <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:10px 12px;margin-bottom:14px;">
            <div style="font-size:0.72rem;font-weight:800;color:var(--slate-500);text-transform:uppercase;letter-spacing:0.03em;margin-bottom:7px;">
              🧪 Resmi iyzico Sandbox Test Kartları (Tek Tıkla Doldur)
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" style="font-size:0.73rem;padding:4px 9px;" onclick="app.fillIyzicoTestCard('5526 0800 0000 0006', '12/30', '123')">✅ Axess Mastercard</button>
              <button type="button" class="btn btn-outline btn-sm" style="font-size:0.73rem;padding:4px 9px;" onclick="app.fillIyzicoTestCard('4543 5900 0000 0006', '12/30', '123')">✅ İş Bankası Visa</button>
              <button type="button" class="btn btn-outline btn-sm" style="font-size:0.73rem;padding:4px 9px;color:#e11d48;" onclick="app.fillIyzicoTestCard('4111 1111 1111 1129', '12/30', '123')">❌ Yetersiz Bakiye</button>
              <button type="button" class="btn btn-outline btn-sm" style="font-size:0.73rem;padding:4px 9px;color:#e11d48;" onclick="app.fillIyzicoTestCard('4125 1111 1111 1115', '12/30', '123')">❌ Süresi Dolmuş</button>
            </div>
          </div>

          <div class="price-breakdown-card" style="margin-bottom:14px;">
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
                <input type="text" id="iyzCardNumberInput" name="cardNumber" class="form-control" required maxlength="19" value="5526 0800 0000 0006" oninput="document.getElementById('ccPreviewNumber').textContent = this.value" />
              </div>
            </div>

            <div class="form-grid" style="grid-template-columns:1fr 1fr 1fr;">
              <div class="form-group">
                <label>Son Kullanma Tarihi</label>
                <input type="text" id="iyzExpiryInput" name="expiry" class="form-control" required value="12/30" oninput="document.getElementById('ccPreviewExp').textContent = this.value" />
              </div>
              <div class="form-group">
                <label>CVV Güvenlik Kodu</label>
                <input type="password" id="iyzCvvInput" name="cvv" class="form-control" required maxlength="4" value="123" />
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

            <div style="display:flex;align-items:center;justify-content:space-between;background:var(--slate-50);padding:10px 14px;border-radius:10px;margin-bottom:16px;font-size:0.8rem;flex-wrap:wrap;gap:8px;">
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
                <input type="checkbox" name="instantConfirm" checked />
                <span>Ödeme onaylanınca rezervasyonu doğrudan <strong>Onaylandı</strong> yap</span>
              </label>
              <label style="display:flex;align-items:center;gap:6px;color:var(--rose-600);cursor:pointer;">
                <input type="checkbox" name="simulateFailure" />
                <span>Başarısız Ödeme Simüle Et</span>
              </label>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" class="btn btn-outline" onclick="app.closeModal()">Vazgeç</button>
              <button type="submit" id="iyzicoPaySubmitBtn" class="btn btn-primary">
                🔒 iyzico ile ${this.formatPrice(calc.totalPrice)} Öde
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
    this.checkIyzicoSandboxStatus();
  },

  async submitReservationPayment(form) {
    const l = this.state.selectedListing;
    const d = this.state.bookingDraft;
    const calc = d && d.calcResult;
    if (this.state.user && l && Number(l.hostId) === Number(this.state.user.id)) {
      this.toast('Kendi ilanınıza rezervasyon yapamazsınız.', 'error');
      this.closeModal();
      return;
    }
    const formData = new FormData(form);
    const submitBtn = document.getElementById('iyzicoPaySubmitBtn');
    const origBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    const simulateFailure = formData.get('simulateFailure') === 'on';
    const cardHolder = String(formData.get('cardHolder') || '').trim();
    const cardNumber = String(formData.get('cardNumber') || '').trim();
    const expiry = String(formData.get('expiry') || '12/30').trim();
    const cvv = String(formData.get('cvv') || '123').trim();
    const installments = Number(formData.get('installments') || 1);

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '⏳ iyzico Sandbox Provizyonu Alınıyor...';
    }

    let iyzicoResult = null;
    try {
      // Gerçek HTTP/HTTPS ortamında (localhost:3000 veya Vercel) canlı iyzico Sandbox API çağrısı yap
      if (!simulateFailure && typeof window !== 'undefined' && window.location.protocol !== 'file:') {
        try {
          const iyzResp = await fetch('/api/iyzico/pay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: (calc && calc.totalPrice) || 100,
              installments,
              cardHolder,
              cardNumber,
              expiry,
              cvv,
              listingId: l.id,
              listingTitle: l.title,
              listingCategory: l.categoryLabel || 'Konaklama',
              buyerId: this.state.user ? this.state.user.id : 1,
              buyerName: this.state.user ? this.state.user.name : cardHolder,
              buyerEmail: this.state.user ? this.state.user.email : 'misafir@staynova.com',
              buyerPhone: this.state.user ? this.state.user.phone : '',
              buyerCity: this.state.user ? this.state.user.city : 'Istanbul'
            })
          });
          const ct = iyzResp.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            const iyzData = await iyzResp.json();
            if (iyzResp.ok && iyzData.ok) {
              iyzicoResult = iyzData;
            } else if (iyzResp.status === 402 || (iyzData && iyzData.errorCode && iyzData.errorCode !== 'NOT_CONFIGURED')) {
              throw new Error(`iyzico Reddi: ${iyzData.error || iyzData.errorMessage || 'Kart provizyonu onaylanmadı.'}`);
            }
          }
        } catch (iyzErr) {
          if (iyzErr && String(iyzErr.message || '').startsWith('iyzico Reddi:')) {
            throw iyzErr;
          }
          // Sunucu / Vercel env erişilemezse yerel demo akışına düş
        }
      }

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
            cardHolder,
            cardNumber,
            expiry,
            installments,
            simulateFailure,
            iyzicoResult
          }
        })
      });

      this.closeModal();
      if (iyzicoResult && iyzicoResult.paymentId) {
        this.toast(`✅ iyzico Sandbox ödemesi onaylandı! (İşlem No: ${iyzicoResult.transactionCode})`, 'success');
      } else {
        this.toast(res.message, 'success');
      }
      await this.refreshAllData();
      this.navigate('trips');
    } catch (err) {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnHtml;
      }
      this.toast(err.message, 'error');
    }
  },

  setFinanceTab(tab) {
    this.state.financeActiveTab = tab;
    this.renderAll();
  },

  financeHostStatus: 'all',
  financeHostSearch: '',
  financeHostSort: 'newest',
  financeHostPage: 1,
  financeGuestStatus: 'all',
  financeGuestSearch: '',
  financeGuestSort: 'newest',
  financeGuestPage: 1,
  financePageSize: 6,

  setFinanceFilter(scope, key, val, focusInputId = null) {
    if (scope === 'host') {
      if (key === 'status') this.financeHostStatus = val;
      if (key === 'search') this.financeHostSearch = val;
      if (key === 'sort') this.financeHostSort = val;
      this.financeHostPage = 1;
    } else {
      if (key === 'status') this.financeGuestStatus = val;
      if (key === 'search') this.financeGuestSearch = val;
      if (key === 'sort') this.financeGuestSort = val;
      this.financeGuestPage = 1;
    }
    this.renderAll();
    if (focusInputId) {
      const inp = document.getElementById(focusInputId);
      if (inp) {
        inp.focus();
        const len = inp.value.length;
        try { inp.setSelectionRange(len, len); } catch (_) {}
      }
    }
  },

  setFinancePage(scope, pageNum) {
    if (scope === 'host') {
      this.financeHostPage = Math.max(1, Number(pageNum) || 1);
    } else {
      this.financeGuestPage = Math.max(1, Number(pageNum) || 1);
    }
    this.renderAll();
    const anchorId = scope === 'host' ? 'financeHostSection' : 'financeGuestSection';
    setTimeout(() => {
      const el = document.getElementById(anchorId);
      if (el) {
        const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 90);
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 20);
  },

  filterAndSortPayments(list, statusFilter, searchText, sortKey) {
    const q = String(searchText || '').trim().toLocaleLowerCase('tr-TR');
    let arr = (list || []).filter(r => {
      const p = r.payment || {};
      const pStatus = p.paymentStatus || p.payment_status || 'paid';
      if (statusFilter && statusFilter !== 'all' && pStatus !== statusFilter) return false;
      if (q) {
        const hay = `${p.invoiceNo || ''} ${p.transactionCode || ''} ${r.reservationCode || ''} ${r.listingTitle || ''} ${r.guestName || ''} ${p.cardBrand || ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    arr = arr.slice();
    if (sortKey === 'amount_desc') {
      arr.sort((a, b) => Number(b.totalPrice || 0) - Number(a.totalPrice || 0));
    } else if (sortKey === 'amount_asc') {
      arr.sort((a, b) => Number(a.totalPrice || 0) - Number(b.totalPrice || 0));
    } else {
      arr.sort((a, b) => String((b.payment && b.payment.createdAt) || b.createdAt || '').localeCompare(String((a.payment && a.payment.createdAt) || a.createdAt || '')) || (Number(b.id || 0) - Number(a.id || 0)));
    }
    return arr;
  },

  renderFinancePaginationBar(scope, currentPage, totalPages, startIdx, endIdx, totalItems) {
    if (totalPages <= 1) return '';
    const pages = [];
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return `
      <nav class="explore-pagination-wrap" style="margin-top:18px;padding:14px 16px;" aria-label="Ödeme Sayfalama">
        <div class="explore-pagination-info">
          <strong>${startIdx + 1}–${endIdx}</strong> arası gösteriliyor · Toplam <strong>${totalItems}</strong> işlem (Sayfa <strong>${currentPage}</strong> / ${totalPages})
        </div>
        <div class="explore-pagination-controls">
          <button type="button" class="pagination-btn pagination-nav-btn" ${currentPage <= 1 ? 'disabled' : ''} onclick="app.setFinancePage('${scope}', ${currentPage - 1})">
            <span>‹</span><span class="pagination-nav-text">Önceki</span>
          </button>
          <div class="pagination-pages-group">
            ${pages.map(p => `
              <button type="button" class="pagination-btn ${p === currentPage ? 'active' : ''}" onclick="app.setFinancePage('${scope}', ${p})">${p}</button>
            `).join('')}
          </div>
          <button type="button" class="pagination-btn pagination-nav-btn" ${currentPage >= totalPages ? 'disabled' : ''} onclick="app.setFinancePage('${scope}', ${currentPage + 1})">
            <span class="pagination-nav-text">Sonraki</span><span>›</span>
          </button>
        </div>
      </nav>
    `;
  },

  renderFinanceView() {
    const u = this.state.user;
    const isHost = u && ['host', 'admin'].includes(u.role);
    const myId = u ? u.id : null;
    const activeTab = isHost ? (this.state.financeActiveTab || 'host') : 'guest';
    const pageSize = this.financePageSize || 6;

    // Misafir yalnızca kendi yaptığı ödeme ve faturaları görür
    const allGuestTx = this.state.payments.guestTransactions || [];
    const guestTx = allGuestTx.filter(t => !myId || t.guestId === myId);

    // Ev sahibi yalnızca kendi mülklerine ait finansal hakedişleri görür
    const allHostTx = this.state.payments.hostTransactions || [];
    const hostTx = isHost ? allHostTx.filter(t => !myId || t.hostId === myId) : [];

    const totalSpent = guestTx.filter(t => t.payment && t.payment.paymentStatus === 'paid').reduce((s, t) => s + (t.totalPrice || 0), 0);
    const totalRefunded = guestTx.reduce((s, t) => s + ((t.payment && t.payment.refundedAmount) || 0), 0);
    const totalHostNet = hostTx.filter(t => t.payment && t.payment.paymentStatus === 'paid').reduce((s, t) => s + (t.hostNetPayout || 0), 0);
    const totalHostGross = hostTx.reduce((s, t) => s + (t.totalPrice || 0), 0);

    const payStatusMap = {
      paid: '✅ Ödendi',
      refunded: '↩️ İade Edildi',
      pending: '⏳ Bekliyor',
      failed: '✕ Başarısız'
    };

    const payFilterTabs = [
      { id: 'all', label: 'Tümü' },
      { id: 'paid', label: '✅ Ödendi' },
      { id: 'refunded', label: '↩️ İade Edildi' },
      { id: 'pending', label: '⏳ Bekliyor' }
    ];

    // Ev Sahibi İşlemleri Filtreleme + Sayfalama
    const filteredHostTx = this.filterAndSortPayments(hostTx, this.financeHostStatus, this.financeHostSearch, this.financeHostSort);
    const hostTotalPages = Math.max(1, Math.ceil(filteredHostTx.length / pageSize));
    const hostPage = Math.min(Math.max(1, this.financeHostPage || 1), hostTotalPages);
    this.financeHostPage = hostPage;
    const hostStart = (hostPage - 1) * pageSize;
    const hostEnd = Math.min(hostStart + pageSize, filteredHostTx.length);
    const pagedHostTx = filteredHostTx.slice(hostStart, hostEnd);

    // Misafir İşlemleri Filtreleme + Sayfalama
    const filteredGuestTx = this.filterAndSortPayments(guestTx, this.financeGuestStatus, this.financeGuestSearch, this.financeGuestSort);
    const guestTotalPages = Math.max(1, Math.ceil(filteredGuestTx.length / pageSize));
    const guestPage = Math.min(Math.max(1, this.financeGuestPage || 1), guestTotalPages);
    this.financeGuestPage = guestPage;
    const guestStart = (guestPage - 1) * pageSize;
    const guestEnd = Math.min(guestStart + pageSize, filteredGuestTx.length);
    const pagedGuestTx = filteredGuestTx.slice(guestStart, guestEnd);

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:14px;">
        <h1 style="font-size:1.55rem;font-weight:700;margin:0;">
          ${isHost ? 'Kazanç ve Ödemeler' : 'Ödemeler ve Faturalar'}
        </h1>
        ${isHost ? `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button"
                    class="btn ${activeTab === 'host' ? 'btn-dark' : 'btn-outline'} btn-sm"
                    style="border-radius:999px;padding:8px 16px;font-size:0.84rem;font-weight:600;"
                    onclick="app.setFinanceTab('host')">
              Mülk Gelirleri ve Hakedişler (${hostTx.length})
            </button>
            <button type="button"
                    class="btn ${activeTab === 'guest' ? 'btn-dark' : 'btn-outline'} btn-sm"
                    style="border-radius:999px;padding:8px 16px;font-size:0.84rem;font-weight:600;"
                    onclick="app.setFinanceTab('guest')">
              Kendi Konaklama Ödemelerim (${guestTx.length})
            </button>
          </div>
        ` : ''}
      </div>

      <!-- ÖZET FİNANS KARTLARI -->
      <div class="stats-grid" style="margin-bottom:24px;">
        ${(isHost && activeTab === 'host') ? `
          <div class="stat-card">
            <div class="stat-label">Net Kazanç</div>
            <div class="stat-value" style="color:var(--emerald-600);">${this.formatPrice(totalHostNet)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Brüt Tahsilat</div>
            <div class="stat-value">${this.formatPrice(totalHostGross)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Toplam İşlem</div>
            <div class="stat-value">${hostTx.length} Rezervasyon</div>
          </div>
        ` : `
          <div class="stat-card">
            <div class="stat-label">Toplam Ödeme</div>
            <div class="stat-value">${this.formatPrice(totalSpent)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">İade Alınan</div>
            <div class="stat-value">${this.formatPrice(totalRefunded)}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Fatura Sayısı</div>
            <div class="stat-value">${guestTx.length} Adet</div>
          </div>
        `}
      </div>

      <!-- EV SAHİBİ HAKEDİŞ VE NET KAZANÇ TABLOSU -->
      ${(isHost && activeTab === 'host') ? `
        <div class="panel-card" id="financeHostSection" style="margin-bottom:24px;">
          <h2 style="font-size:1.1rem;font-weight:700;margin-bottom:14px;">Mülk Gelirleri ve Hakedişler (${filteredHostTx.length}${filteredHostTx.length !== hostTx.length ? ` / ${hostTx.length}` : ''})</h2>

          ${hostTx.length > 0 ? `
            <div class="list-filter-toolbar">
              <div class="list-filter-pills">
                ${payFilterTabs.map(t => `
                  <button type="button"
                          class="cat-pill ${this.financeHostStatus === t.id ? 'active' : ''}"
                          style="padding:6px 12px;font-size:0.78rem;"
                          onclick="app.setFinanceFilter('host', 'status', '${t.id}')">
                    ${t.label}
                  </button>
                `).join('')}
              </div>
              <div class="list-filter-inputs">
                <input type="text"
                       id="financeHostSearchInput"
                       class="form-control list-filter-search"
                       placeholder="🔍 Kod, mülk veya misafir ara..."
                       value="${this.escapeHtml(this.financeHostSearch)}"
                       oninput="app.setFinanceFilter('host', 'search', this.value, 'financeHostSearchInput')" />
                <select class="form-control list-filter-select"
                        onchange="app.setFinanceFilter('host', 'sort', this.value)">
                  <option value="newest" ${this.financeHostSort === 'newest' ? 'selected' : ''}>En Yeni</option>
                  <option value="amount_desc" ${this.financeHostSort === 'amount_desc' ? 'selected' : ''}>Tutar: Yüksekten Düşüğe</option>
                  <option value="amount_asc" ${this.financeHostSort === 'amount_asc' ? 'selected' : ''}>Tutar: Düşükten Yükseğe</option>
                </select>
              </div>
            </div>
          ` : ''}

          ${hostTx.length === 0 ? `<p style="color:var(--slate-500);padding:14px 0;">Henüz tamamlanmış bir hakediş kaydı bulunmuyor.</p>` : filteredHostTx.length === 0 ? `
            <div style="text-align:center;padding:28px 16px;color:var(--slate-500);">
              <div>Seçili filtrelere uygun hakediş kaydı bulunamadı.</div>
              <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="app.financeHostStatus='all'; app.financeHostSearch=''; app.financeHostPage=1; app.renderAll();">Filtreleri Temizle</button>
            </div>
          ` : `
            <div class="data-table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Kod</th>
                    <th>Mülk</th>
                    <th>Misafir</th>
                    <th>Brüt Tutar</th>
                    <th>Net Kazanç</th>
                    <th>Durum</th>
                    <th>Detay</th>
                  </tr>
                </thead>
                <tbody>
                  ${pagedHostTx.map(r => {
                    const p = r.payment || {};
                    const statusText = payStatusMap[p.paymentStatus] || (p.paymentStatus === 'paid' ? '✅ Ödendi' : p.paymentStatus);
                    return `
                      <tr>
                        <td><strong>${this.escapeHtml(r.reservationCode)}</strong></td>
                        <td>
                          <strong>${this.escapeHtml(r.listingTitle)}</strong>
                          <div style="font-size:0.75rem;color:var(--slate-500);">${r.checkIn} → ${r.checkOut}</div>
                        </td>
                        <td>${this.escapeHtml(r.guestName)}</td>
                        <td>${this.formatPrice(r.totalPrice)}</td>
                        <td><strong style="color:var(--emerald-600);font-size:0.95rem;">${this.formatPrice(r.hostNetPayout)}</strong></td>
                        <td><span class="status-pill ${p.paymentStatus || 'paid'}">${statusText}</span></td>
                        <td>
                          <button type="button" class="btn btn-outline btn-sm" onclick="app.openPaymentDetailModal(${r.id}, 'host')">🔍 Detay</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
            ${this.renderFinancePaginationBar('host', hostPage, hostTotalPages, hostStart, hostEnd, filteredHostTx.length)}
          `}
        </div>
      ` : ''}

      <!-- KONAKLAMA ÖDEMELERİ VE FATURALAR -->
      ${(!isHost || activeTab === 'guest') ? `
        <div class="panel-card" id="financeGuestSection">
          <h2 style="font-size:1.1rem;font-weight:700;margin-bottom:14px;">${isHost ? 'Kendi Konaklama Ödemelerim' : 'Ödeme ve Fatura Geçmişim'} (${filteredGuestTx.length}${filteredGuestTx.length !== guestTx.length ? ` / ${guestTx.length}` : ''})</h2>

          ${guestTx.length > 0 ? `
            <div class="list-filter-toolbar">
              <div class="list-filter-pills">
                ${payFilterTabs.map(t => `
                  <button type="button"
                          class="cat-pill ${this.financeGuestStatus === t.id ? 'active' : ''}"
                          style="padding:6px 12px;font-size:0.78rem;"
                          onclick="app.setFinanceFilter('guest', 'status', '${t.id}')">
                    ${t.label}
                  </button>
                `).join('')}
              </div>
              <div class="list-filter-inputs">
                <input type="text"
                       id="financeGuestSearchInput"
                       class="form-control list-filter-search"
                       placeholder="🔍 Fatura no, mülk veya kod ara..."
                       value="${this.escapeHtml(this.financeGuestSearch)}"
                       oninput="app.setFinanceFilter('guest', 'search', this.value, 'financeGuestSearchInput')" />
                <select class="form-control list-filter-select"
                        onchange="app.setFinanceFilter('guest', 'sort', this.value)">
                  <option value="newest" ${this.financeGuestSort === 'newest' ? 'selected' : ''}>En Yeni</option>
                  <option value="amount_desc" ${this.financeGuestSort === 'amount_desc' ? 'selected' : ''}>Tutar: Yüksekten Düşüğe</option>
                  <option value="amount_asc" ${this.financeGuestSort === 'amount_asc' ? 'selected' : ''}>Tutar: Düşükten Yükseğe</option>
                </select>
              </div>
            </div>
          ` : ''}

          ${guestTx.length === 0 ? `
            <p style="color:var(--slate-500);padding:14px 0;">Henüz adınıza kayıtlı bir ödeme veya fatura bulunmuyor.</p>
          ` : filteredGuestTx.length === 0 ? `
            <div style="text-align:center;padding:28px 16px;color:var(--slate-500);">
              <div>Seçili filtrelere uygun ödeme veya fatura bulunamadı.</div>
              <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="app.financeGuestStatus='all'; app.financeGuestSearch=''; app.financeGuestPage=1; app.renderAll();">Filtreleri Temizle</button>
            </div>
          ` : `
            <div class="data-table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Fatura No</th>
                    <th>Konaklama & Tarih</th>
                    <th>Kart</th>
                    <th>Toplam</th>
                    <th>Durum</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  ${pagedGuestTx.map(r => {
                    const p = r.payment || {};
                    const canRequestRefund = ['pending', 'confirmed'].includes(r.status) && (p.paymentStatus === 'paid' || !p.paymentStatus);
                    return `
                      <tr>
                        <td><strong>${this.escapeHtml(p.invoiceNo || 'FAT-' + r.id)}</strong></td>
                        <td>
                          <strong>${this.escapeHtml(r.listingTitle)}</strong>
                          <div style="font-size:0.75rem;color:var(--slate-500);">${r.checkIn} → ${r.checkOut} (${r.nights} gece)</div>
                        </td>
                        <td>${this.escapeHtml(p.cardBrand || 'Kart')} ${this.escapeHtml(p.cardMasked || '••••')}</td>
                        <td><strong>${this.formatPrice(p.amount || r.totalPrice)}</strong></td>
                        <td>
                          <span class="status-pill ${p.paymentStatus || 'paid'}">
                            ${payStatusMap[p.paymentStatus] || '✅ Ödendi'}
                          </span>
                        </td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="btn btn-outline btn-sm" onclick="app.openPaymentDetailModal(${r.id}, 'guest')">🔍 Detay</button>
                            <button type="button" class="btn btn-outline btn-sm" onclick="app.openInvoiceModal(${r.id})">🧾 Fatura</button>
                            ${canRequestRefund ? `
                              <button type="button" class="btn btn-danger btn-sm" onclick="app.cancelReservationPrompt(${r.id}, '${r.cancellationPolicy || 'esnek'}', ${r.totalPrice})">↩️ İade Talep Et</button>
                            ` : ''}
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
            ${this.renderFinancePaginationBar('guest', guestPage, guestTotalPages, guestStart, guestEnd, filteredGuestTx.length)}
          `}
        </div>
      ` : ''}
    `;
  },

  findPaymentRecord(reservationId) {
    const allRes = [
      ...(this.state.reservations || []),
      ...(this.state.hostReservations || []),
      ...((this.state.payments && this.state.payments.guestTransactions) || []),
      ...((this.state.payments && this.state.payments.hostTransactions) || []),
      ...((this.state.payments && this.state.payments.allTransactions) || [])
    ];
    return allRes.find(item => item && Number(item.id) === Number(reservationId)) || null;
  },

  openPaymentDetailModal(reservationId, scope = 'host') {
    const r = this.findPaymentRecord(reservationId);
    if (!r) {
      this.toast('Ödeme detayı bulunamadı.', 'error');
      return;
    }
    const p = r.payment || {};
    const payStatus = p.paymentStatus || p.payment_status || 'paid';
    const payStatusLabels = {
      paid: '✅ Ödendi',
      refunded: '↩️ İade Edildi',
      pending: '⏳ Bekliyor',
      failed: '✕ Başarısız'
    };
    const resStatusLabels = {
      pending: '⏳ Onay Bekliyor',
      confirmed: '✅ Onaylandı',
      completed: '🏁 Tamamlandı',
      cancelled: '✕ İptal Edildi & İade',
      disputed: '⚠️ Anlaşmazlık'
    };
    const isRefunded = payStatus === 'refunded' || r.status === 'cancelled';
    const refundedAmt = Number(p.refundedAmount || r.refundAmount || 0);
    const createdDate = String(p.createdAt || r.createdAt || '').slice(0, 16).replace('T', ' ');
    const policyMeta = (typeof POLICY_META !== 'undefined' && POLICY_META[r.cancellationPolicy]) || { label: 'Esnek İptal' };

    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:620px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:16px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                <h2 style="font-size:1.2rem;font-weight:800;margin:0;">💳 Ödeme & Hakediş Detayı</h2>
                <span class="status-pill ${payStatus}">${payStatusLabels[payStatus] || payStatus}</span>
              </div>
              <div style="font-size:0.78rem;color:var(--slate-500);">
                Rezervasyon: <strong>${this.escapeHtml(r.reservationCode || '#' + r.id)}</strong> · Fatura: <strong>${this.escapeHtml(p.invoiceNo || 'FAT-' + r.id)}</strong>${p.transactionCode ? ` · İşlem: <strong>${this.escapeHtml(p.transactionCode)}</strong>` : ''}
              </div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="app.closeModal()">✕ Kapat</button>
          </div>

          <!-- Mülk ve Konaklama Kartı -->
          <div style="display:flex;gap:14px;align-items:center;padding:12px;border-radius:14px;background:var(--slate-50);border:1px solid var(--slate-200);margin-bottom:14px;flex-wrap:wrap;">
            ${r.listingCover ? `<img src="${this.escapeHtml(r.listingCover)}" style="width:90px;height:68px;border-radius:10px;object-fit:cover;flex-shrink:0;cursor:pointer;" onclick="app.closeModal(); app.navigate('listing-detail', ${r.listingId})" />` : ''}
            <div style="flex:1;min-width:200px;">
              <div style="font-weight:800;font-size:0.96rem;color:var(--slate-900);cursor:pointer;" onclick="app.closeModal(); app.navigate('listing-detail', ${r.listingId})">
                ${this.escapeHtml(r.listingTitle || 'Konaklama Mülkü')}
              </div>
              <div style="font-size:0.8rem;color:var(--slate-600);margin-top:3px;">
                📅 <strong>${this.escapeHtml(r.checkIn)}</strong> → <strong>${this.escapeHtml(r.checkOut)}</strong> (${r.nights || 1} gece)
                ${r.listingCity ? ` • 📍 ${this.escapeHtml(r.listingCity)}` : ''}
              </div>
              <div style="font-size:0.78rem;color:var(--slate-500);margin-top:3px;">
                👥 ${r.adults || 1} Yetişkin${r.children ? `, ${r.children} Çocuk` : ''} • Durum: <strong>${resStatusLabels[r.status] || r.status}</strong> • Politika: ${this.escapeHtml(policyMeta.label)}
              </div>
            </div>
          </div>

          <!-- Taraflar & Kart Bilgisi -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;font-size:0.82rem;">
            <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:12px;">
              <div style="font-size:0.7rem;font-weight:800;color:var(--slate-500);text-transform:uppercase;margin-bottom:4px;">
                ${scope === 'host' ? 'Misafir Bilgileri' : 'Ev Sahibi Bilgileri'}
              </div>
              <div style="font-weight:800;color:var(--slate-900);">${this.escapeHtml(scope === 'host' ? (r.guestName || 'Misafir') : (r.hostName || 'Ev Sahibi'))}</div>
              ${scope === 'host' && r.guestEmail ? `<div style="color:var(--slate-600);margin-top:2px;">✉️ ${this.escapeHtml(r.guestEmail)}</div>` : ''}
              ${scope === 'host' && r.guestPhone ? `<div style="color:var(--slate-600);margin-top:2px;">📞 ${this.escapeHtml(r.guestPhone)}</div>` : ''}
              ${scope !== 'host' && r.hostEmail ? `<div style="color:var(--slate-600);margin-top:2px;">✉️ ${this.escapeHtml(r.hostEmail)}</div>` : ''}
            </div>
            <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:12px;">
              <div style="font-size:0.7rem;font-weight:800;color:var(--slate-500);text-transform:uppercase;margin-bottom:4px;">Ödeme Yöntemi & Tarih</div>
              <div style="font-weight:700;color:var(--slate-900);">💳 ${this.escapeHtml(p.cardBrand || 'Kart')} ${this.escapeHtml(p.cardMasked || '••••')}</div>
              <div style="color:var(--slate-600);margin-top:2px;">Taksit: <strong>${Number(p.installments || 1) === 1 ? 'Tek Çekim' : `${p.installments} Taksit`}</strong></div>
              ${(p.iyzicoPaymentId || String(p.paymentProvider || '').includes('iyzico')) ? `
                <div style="margin-top:4px;font-size:0.74rem;font-weight:700;color:#1d4ed8;">
                  🛡️ iyzico ${p.iyzicoPaymentId ? `Sandbox · ID #${this.escapeHtml(p.iyzicoPaymentId)}` : 'Demo'}
                </div>
              ` : ''}
              ${createdDate ? `<div style="color:var(--slate-500);margin-top:2px;">🕒 ${this.escapeHtml(createdDate)}</div>` : ''}
            </div>
          </div>

          <!-- Finansal Kalemler -->
          <div class="price-breakdown-card" style="margin-bottom:14px;">
            <div class="breakdown-row">
              <span>Konaklama Bedeli (${r.nights || 1} gece)</span>
              <span>${this.formatPrice(r.accommodationTotal || 0)}</span>
            </div>
            <div class="breakdown-row">
              <span>Temizlik Ücreti</span>
              <span>${this.formatPrice(r.cleaningFee || 0)}</span>
            </div>
            <div class="breakdown-row">
              <span>Platform Hizmet Bedeli</span>
              <span>${this.formatPrice(r.serviceFee || p.platformCommission || 0)}</span>
            </div>
            <div class="breakdown-row">
              <span>KDV ve Konaklama Vergisi</span>
              <span>${this.formatPrice(r.taxAmount || p.taxAmount || 0)}</span>
            </div>
            <div class="breakdown-row total">
              <span>Brüt Toplam Tutar</span>
              <span>${this.formatPrice(p.amount || r.totalPrice || 0)}</span>
            </div>
            <div class="breakdown-row" style="padding-top:6px;font-weight:800;color:var(--emerald-600);">
              <span>Ev Sahibi Net Kazancı (Hakediş)</span>
              <span>${this.formatPrice(isRefunded ? Math.max(0, Number(r.totalPrice || 0) - refundedAmt) : (r.hostNetPayout || p.hostPayout || 0))}</span>
            </div>
          </div>

          ${isRefunded ? `
            <div style="background:rgba(225,29,72,0.08);border:1px solid rgba(225,29,72,0.28);border-radius:12px;padding:12px 14px;margin-bottom:14px;font-size:0.83rem;">
              <div style="font-weight:800;color:#e11d48;margin-bottom:4px;">↩️ İptal & İade Özeti</div>
              <div>İade Edilen Tutar: <strong>${this.formatPrice(refundedAmt)}</strong></div>
              ${r.cancellationReason ? `<div style="margin-top:3px;color:var(--slate-600);">Gerekçe: ${this.escapeHtml(r.cancellationReason)}</div>` : ''}
            </div>
          ` : ''}

          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:6px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${r.payment ? `<button type="button" class="btn btn-outline btn-sm" onclick="app.openInvoiceModal(${r.id})">🧾 Fatura / Dekont</button>` : ''}
              ${r.listingId ? `<button type="button" class="btn btn-outline btn-sm" onclick="app.closeModal(); app.navigate('listing-detail', ${r.listingId})">🏠 İlana Git</button>` : ''}
            </div>
            <button type="button" class="btn btn-primary btn-sm" onclick="app.closeModal()">Tamam</button>
          </div>
        </div>
      </div>
    `;
  },

  openInvoiceModal(reservationId) {
    const r = this.findPaymentRecord(reservationId);
    if (!r || !r.payment) return;
    const p = r.payment;

    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:650px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid var(--slate-900);padding-bottom:14px;margin-bottom:16px;">
            <div>
              <div style="color:var(--brand);font-weight:800;font-size:1.3rem;">✦ STAYNOVA E-ARŞİV FATURA & ÖDEME DEKONTU</div>
              <div style="font-size:0.78rem;color:var(--slate-500);">StayNova Turizm ve Konaklama Teknolojileri A.Ş.</div>
            </div>
            <div style="text-align:right;font-size:0.82rem;">
              <div><strong>Fatura No:</strong> ${this.escapeHtml(p.invoiceNo)}</div>
              <div><strong>İşlem Kodu:</strong> ${this.escapeHtml(p.transactionCode)}</div>
              <div><strong>Tarih:</strong> ${p.createdAt.slice(0, 10)}</div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:16px;font-size:0.85rem;">
            <div style="background:var(--slate-50);padding:12px;border-radius:10px;">
              <div style="font-weight:700;color:var(--slate-500);font-size:0.74rem;">SAYIN (MİSAFİR BİLGİLERİ)</div>
              <div style="font-weight:800;margin-top:2px;">${this.escapeHtml(r.guestName)}</div>
              <div>${this.escapeHtml(r.guestEmail)}</div>
              <div>Kart: ${this.escapeHtml(p.cardBrand)} ${this.escapeHtml(p.cardMasked)}</div>
            </div>
            <div style="background:var(--slate-50);padding:12px;border-radius:10px;">
              <div style="font-weight:700;color:var(--slate-500);font-size:0.74rem;">KONAKLAMA DETAYI</div>
              <div style="font-weight:800;margin-top:2px;">${this.escapeHtml(r.listingTitle)}</div>
              <div>Giriş: ${r.checkIn} | Çıkış: ${r.checkOut} (${r.nights} Gece)</div>
              <div>Rezervasyon Kodu: ${this.escapeHtml(r.reservationCode)}</div>
            </div>
          </div>

          <table class="data-table" style="margin-bottom:16px;">
            <thead>
              <tr>
                <th>Hizmet Kalemi</th>
                <th>Açıklama</th>
                <th style="text-align:right;">Tutar</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Konaklama Bedeli</td>
                <td>${r.nights} Gece × Dinamik Gecelik Tarife</td>
                <td style="text-align:right;">${this.formatPrice(r.accommodationTotal)}</td>
              </tr>
              <tr>
                <td>Temizlik ve Hijyen Hizmeti</td>
                <td>Standart Çıkış Temizliği</td>
                <td style="text-align:right;">${this.formatPrice(r.cleaningFee)}</td>
              </tr>
              <tr>
                <td>StayNova Platform Hizmet Bedeli</td>
                <td>%12 Güvence ve 7/24 Destek Komisyonu</td>
                <td style="text-align:right;">${this.formatPrice(r.serviceFee)}</td>
              </tr>
              <tr>
                <td>KDV ve Konaklama Vergisi</td>
                <td>%10 Yasal Vergi Kesintisi</td>
                <td style="text-align:right;">${this.formatPrice(r.taxAmount)}</td>
              </tr>
              <tr style="font-weight:800;font-size:1rem;background:var(--slate-50);">
                <td colspan="2">GENEL TOPLAM (${p.installments} Taksit)</td>
                <td style="text-align:right;color:var(--brand);">${this.formatPrice(r.totalPrice)}</td>
              </tr>
            </tbody>
          </table>

          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="status-pill ${p.paymentStatus}">
              Ödeme Durumu: ${p.paymentStatus === 'paid' ? 'ÖDENDİ (ONAYLANDI)' : 'İADE EDİLDİ (' + this.formatPrice(p.refundedAmount) + ')'}
            </span>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-outline btn-sm" onclick="window.print()">🖨️ Yazdır / PDF Kaydet</button>
              <button class="btn btn-primary btn-sm" onclick="app.closeModal()">Tamam</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }
});

