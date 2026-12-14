// MODÜL 5: ÖDEME YÖNETİMİ MODÜLÜ (3D Kredi Kartı Simülatörü, Taksit, Ödeme Durum Takibi, E-Arşiv Fatura/Dekont, Ev Sahibi Net Kazanç)
Object.assign(app, {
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

  setFinanceTab(tab) {
    this.state.financeActiveTab = tab;
    this.renderAll();
  },

  renderFinanceView() {
    const u = this.state.user;
    const isHost = u && ['host', 'admin'].includes(u.role);
    const myId = u ? u.id : null;
    const activeTab = isHost ? (this.state.financeActiveTab || 'host') : 'guest';

    // Misafir yalnızca kendi yaptığı ödeme ve faturaları görür
    const allGuestTx = this.state.payments.guestTransactions || [];
    const guestTx = allGuestTx.filter(t => !myId || t.guestId === myId);

    // Ev sahibi yalnızca kendi mülklerine ait finansal hakedişleri görür
    const allHostTx = this.state.payments.hostTransactions || [];
    const hostTx = isHost ? allHostTx.filter(t => !myId || t.hostId === myId) : [];

    // Ödemesi tamamlanan ve ev sahibinin mülkleri için yeni alınan kiralamalar (Yeni Alım)
    const newPaidHostSales = hostTx.filter(t => {
      const p = t.payment || {};
      const isPaid = (p.paymentStatus === 'paid' || p.payment_status === 'paid');
      const isActive = ['confirmed', 'pending'].includes(t.status);
      return isPaid && isActive;
    });
    const newSalesCount = newPaidHostSales.length;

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
        <div class="panel-card" style="margin-bottom:24px;">
          <h2 style="font-size:1.1rem;font-weight:700;margin-bottom:14px;">Mülk Gelirleri ve Hakedişler (${hostTx.length})</h2>
          ${hostTx.length === 0 ? `<p style="color:var(--slate-500);padding:14px 0;">Henüz tamamlanmış bir hakediş kaydı bulunmuyor.</p>` : `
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
                  </tr>
                </thead>
                <tbody>
                  ${hostTx.map(r => {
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
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      ` : ''}

      <!-- KONAKLAMA ÖDEMELERİ VE FATURALAR -->
      ${(!isHost || activeTab === 'guest') ? `
        <div class="panel-card">
          <h2 style="font-size:1.1rem;font-weight:700;margin-bottom:14px;">${isHost ? 'Kendi Konaklama Ödemelerim' : 'Ödeme ve Fatura Geçmişim'} (${guestTx.length})</h2>
          ${guestTx.length === 0 ? `
            <p style="color:var(--slate-500);padding:14px 0;">Henüz adınıza kayıtlı bir ödeme veya fatura bulunmuyor.</p>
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
                    <th>Fatura</th>
                  </tr>
                </thead>
                <tbody>
                  ${guestTx.map(r => {
                    const p = r.payment || {};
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
                          <button class="btn btn-outline btn-sm" onclick="app.openInvoiceModal(${r.id})">Fatura Görüntüle</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      ` : ''}
    `;
  },

  openInvoiceModal(reservationId) {
    const allRes = [...(this.state.reservations || []), ...(this.state.hostReservations || [])];
    const r = allRes.find(item => item.id === reservationId);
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

