Object.assign(app, {
  // ===========================================================================
  // MODÜL 4: REZERVASYON YÖNETİMİ & SEYAHAT GEÇMİŞİ + MODÜL 6 PUANLAMA TETİKLEYİCİ
  // ===========================================================================
  renderTripsView() {
    const guestList = this.state.reservations || [];
    const hostList = this.state.hostReservations || [];
    const isHostOrAdmin = this.state.user && ['host', 'admin'].includes(this.state.user.role);

    const statusBadgeMap = {
      pending: { label: '⏳ Beklemede', cls: 'pending' },
      confirmed: { label: '✅ Onaylandı', cls: 'confirmed' },
      completed: { label: '🏁 Tamamlandı', cls: 'completed' },
      cancelled: { label: '✕ İptal Edildi & İade', cls: 'cancelled' },
      disputed: { label: '⚠️ Anlaşmazlık (Admin İncelemesinde)', cls: 'flagged' }
    };

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">🧳 Rezervasyon Yönetimi ve Seyahat Geçmişi</h1>
          <p style="color:var(--slate-500);">Aktif ve geçmiş rezervasyonlarınızı takip edin, iptal/iade süreçlerini yönetin ve tamamlanan konaklamaları puanlayın.</p>
        </div>
        <button class="btn-create-listing" onclick="app.navigate('explore')">
          <span class="btn-create-plus">+</span>
          <span>YENİ REZERVASYON</span>
        </button>
      </div>

      <!-- Misafir Seyahatleri -->
      <div class="panel-card">
        <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">👤 Misafir Olarak Seyahatlerim (${guestList.length})</h2>
        ${guestList.length === 0 ? `
          <p style="color:var(--slate-500);padding:20px 0;">Henüz bir seyahat rezervasyonunuz bulunmuyor.</p>
        ` : `
          <div style="display:flex;flex-direction:column;gap:16px;">
            ${guestList.map(r => {
              const st = statusBadgeMap[r.status] || { label: r.status, cls: 'pending' };
              return `
                <div style="border:1px solid var(--slate-200);border-radius:16px;padding:18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;background:#fff;">
                  <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;">
                    <img src="${this.escapeHtml(r.listingCover)}" style="width:110px;height:84px;border-radius:12px;object-fit:cover;cursor:pointer;" onclick="app.navigate('listing-detail', ${r.listingId})" />
                    <div>
                      <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                        <span class="status-pill ${st.cls}">${st.label}</span>
                        <span style="font-size:0.76rem;font-weight:700;color:var(--slate-500);">Kod: ${this.escapeHtml(r.reservationCode)}</span>
                      </div>
                      <h3 style="font-size:1.05rem;font-weight:800;cursor:pointer;" onclick="app.navigate('listing-detail', ${r.listingId})">${this.escapeHtml(r.listingTitle)}</h3>
                      <div style="font-size:0.83rem;color:var(--slate-600);margin-top:3px;">
                        📅 <strong>${r.checkIn}</strong> → <strong>${r.checkOut}</strong> (${r.nights} gece) • 👥 ${r.adults} Yetişkin, ${r.children} Çocuk • 📍 ${this.escapeHtml(r.listingCity)}
                      </div>
                      ${r.status === 'cancelled' ? `
                        <div style="font-size:0.78rem;color:var(--rose-600);font-weight:600;margin-top:4px;">
                          İptal Nedeni: ${this.escapeHtml(r.cancellationReason)} | İade Edilen Tutar: <strong>${this.formatPrice(r.refundAmount)}</strong>
                        </div>
                      ` : ''}
                      ${r.hasReview && r.review ? `
                        <div style="font-size:0.78rem;color:var(--emerald-600);font-weight:700;margin-top:4px;">
                          ⭐ Puanınız: ${r.review.overallRating} / 5.0 — "${this.escapeHtml(r.review.comment.slice(0, 70))}..."
                        </div>
                      ` : ''}
                    </div>
                  </div>

                  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;">
                    <div style="font-size:1.2rem;font-weight:800;color:var(--slate-900);">${this.formatPrice(r.totalPrice)}</div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      ${r.payment ? `<button class="btn btn-outline btn-sm" onclick="app.openInvoiceModal(${r.id})">🧾 Fatura / Dekont</button>` : ''}
                      ${r.status === 'completed' && !r.hasReview ? `
                        <button class="btn btn-primary btn-sm" onclick="app.openReviewModal(${r.id}, '${this.escapeHtml(r.listingTitle)}')">⭐ Puan Ver & Yorum Yaz</button>
                      ` : ''}
                      ${['pending', 'confirmed'].includes(r.status) ? `
                        <button class="btn btn-danger btn-sm" onclick="app.cancelReservationPrompt(${r.id}, '${r.cancellationPolicy}', ${r.totalPrice})">✕ İptal Et & İade Al</button>
                      ` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      ${isHostOrAdmin ? `
        <div class="panel-card">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">🏠 Ev Sahibi Olarak Mülklerime Gelen Rezervasyon Talepleri (${hostList.length})</h2>
          ${hostList.length === 0 ? `<p style="color:var(--slate-500);">İlanlarınıza gelen rezervasyon bulunmuyor.</p>` : `
            <div class="data-table-wrapper">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Kod</th>
                    <th>İlan</th>
                    <th>Misafir</th>
                    <th>Tarihler</th>
                    <th>Toplam / Net Kazanç</th>
                    <th>Durum</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  ${hostList.map(r => {
                    const st = statusBadgeMap[r.status] || { label: r.status, cls: 'pending' };
                    return `
                      <tr>
                        <td><strong>${this.escapeHtml(r.reservationCode)}</strong></td>
                        <td>${this.escapeHtml(r.listingTitle)}</td>
                        <td>${this.escapeHtml(r.guestName)}<br/><span style="font-size:0.74rem;color:var(--slate-500);">${this.escapeHtml(r.guestPhone)}</span></td>
                        <td>${r.checkIn} → ${r.checkOut} (${r.nights} gece)</td>
                        <td>
                          <strong>${this.formatPrice(r.totalPrice)}</strong><br/>
                          <span style="font-size:0.75rem;color:var(--emerald-600);font-weight:700;">Net: ${this.formatPrice(r.hostNetPayout)}</span>
                        </td>
                        <td><span class="status-pill ${st.cls}">${st.label}</span></td>
                        <td>
                          <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            ${r.status === 'pending' ? `<button class="btn btn-success btn-sm" onclick="app.updateReservationStatus(${r.id}, 'confirmed')">✓ Onayla</button>` : ''}
                            ${r.status === 'confirmed' ? `<button class="btn btn-dark btn-sm" onclick="app.updateReservationStatus(${r.id}, 'completed')">🏁 Tamamlandı Yap</button>` : ''}
                            ${['pending', 'confirmed'].includes(r.status) ? `<button class="btn btn-danger btn-sm" onclick="app.updateReservationStatus(${r.id}, 'cancelled')">✕ İptal Et</button>` : ''}
                          </div>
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

  async updateReservationStatus(reservationId, status, reason = '') {
    try {
      const res = await this.api(`/api/reservations/${reservationId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status, reason })
      });
      this.toast(res.message, 'success');
      await this.refreshAllData();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  cancelReservationPrompt(reservationId, policyKey, totalPrice) {
    const policy = POLICY_META[policyKey] || POLICY_META.esnek;
    const ratio = policyKey === 'esnek' ? 1.0 : policyKey === 'orta' ? 0.75 : 0.50;
    const expectedRefund = Math.round(totalPrice * ratio);

    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:520px;">
          <h3 style="margin-bottom:8px;">⚠️ Rezervasyon İptali ve Otomatik İade Hesaplaması</h3>
          <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:14px;margin-bottom:14px;font-size:0.86rem;">
            <div><strong>İlan İptal Politikası:</strong> ${policy.label}</div>
            <div style="margin-top:6px;">Ödenen Tutar: <strong>${this.formatPrice(totalPrice)}</strong></div>
            <div style="margin-top:4px;color:var(--emerald-600);font-weight:800;">Kartınıza İade Edilecek Tutar (%${Math.round(ratio * 100)}): ${this.formatPrice(expectedRefund)}</div>
            <div style="margin-top:6px;font-size:0.78rem;color:var(--slate-500);">* İptal onaylandığında ilgili tarihler takvimde otomatik olarak serbest bırakılır.</div>
          </div>
          <form onsubmit="event.preventDefault(); app.closeModal(); app.updateReservationStatus(${reservationId}, 'cancelled', this.reason.value)">
            <div class="form-group">
              <label>İptal Nedeni</label>
              <input type="text" name="reason" class="form-control" required value="Seyahat planı değişikliği nedeniyle iptal talebi." />
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" class="btn btn-outline" onclick="app.closeModal()">Vazgeç</button>
              <button type="submit" class="btn btn-danger">Rezervasyonu İptal Et ve İadeyi Başlat</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  // ===========================================================================
  // MODÜL 6: DEĞERLENDİRME VE YORUM MODALI (TEMİZLİK, KONUM, İLETİŞİM 1-5)
  // ===========================================================================
  openReviewModal(reservationId, listingTitle) {
    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:540px;">
          <h3 style="margin-bottom:6px;">⭐ Konaklama Değerlendirmesi ve Puanlama</h3>
          <p style="font-size:0.84rem;color:var(--slate-500);margin-bottom:16px;">
            <strong>${this.escapeHtml(listingTitle)}</strong> konaklamanız tamamlandı. Lütfen 3 ana kriterde 1-5 arası puan verip deneyiminizi paylaşın.
          </p>
          <form onsubmit="event.preventDefault(); app.submitReviewForm(${reservationId}, this)">
            <div class="form-grid" style="grid-template-columns:1fr 1fr 1fr;">
              <div class="form-group">
                <label>✨ Temizlik (1-5)</label>
                <select name="cleanlinessRating" class="form-control">
                  <option value="5">5 ★ Mükemmel</option>
                  <option value="4">4 ★ Çok İyi</option>
                  <option value="3">3 ★ Orta</option>
                  <option value="2">2 ★ Geliştirilmeli</option>
                  <option value="1">1 ★ Kötü</option>
                </select>
              </div>
              <div class="form-group">
                <label>📍 Konum (1-5)</label>
                <select name="locationRating" class="form-control">
                  <option value="5">5 ★ Mükemmel</option>
                  <option value="4">4 ★ Çok İyi</option>
                  <option value="3">3 ★ Orta</option>
                  <option value="2">2 ★ Geliştirilmeli</option>
                  <option value="1">1 ★ Kötü</option>
                </select>
              </div>
              <div class="form-group">
                <label>💬 İletişim (1-5)</label>
                <select name="communicationRating" class="form-control">
                  <option value="5">5 ★ Mükemmel</option>
                  <option value="4">4 ★ Çok İyi</option>
                  <option value="3">3 ★ Orta</option>
                  <option value="2">2 ★ Geliştirilmeli</option>
                  <option value="1">1 ★ Kötü</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label>Deneyiminiz ve Yorumunuz</label>
              <textarea name="comment" rows="4" class="form-control" required placeholder="Odanın temizliği, manzarası, olanakları ve ev sahibinin ilgisi nasıldı?"></textarea>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" class="btn btn-outline" onclick="app.closeModal()">İptal</button>
              <button type="submit" class="btn btn-primary">⭐ Değerlendirmeyi Yayınla</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async submitReviewForm(reservationId, form) {
    const fd = new FormData(form);
    try {
      const res = await this.api('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          reservationId,
          cleanlinessRating: Number(fd.get('cleanlinessRating')),
          locationRating: Number(fd.get('locationRating')),
          communicationRating: Number(fd.get('communicationRating')),
          comment: fd.get('comment')
        })
      });
      this.closeModal();
      this.toast(res.message, 'success');
      await this.refreshAllData();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  // ===========================================================================
  // MODÜL 5: FİNANSAL İŞLEM GEÇMİŞİ, FATURA/DEKONT ÖZETİ VE EV SAHİBİ KAZANÇ DÖKÜMÜ
  // ===========================================================================
  setFinanceTab(tab) {
    this.state.financeActiveTab = tab;
    this.renderAll();
  },

  renderFinanceView() {
    const u = this.state.user;
    const isHost = u && ['host', 'admin'].includes(u.role);
    const activeTab = isHost ? (this.state.financeActiveTab || 'host') : 'guest';
    const guestTx = this.state.payments.guestTransactions || [];
    const hostTx = this.state.payments.hostTransactions || [];
    const totalSpent = guestTx.filter(t => t.payment.paymentStatus === 'paid').reduce((s, t) => s + t.totalPrice, 0);
    const totalRefunded = guestTx.reduce((s, t) => s + (t.payment.refundedAmount || 0), 0);
    const totalHostNet = hostTx.filter(t => t.payment.paymentStatus === 'paid').reduce((s, t) => s + t.hostNetPayout, 0);

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:14px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">${isHost ? 'Kazanç ve Ödemeler' : '💳 Ödeme Yönetimi ve Finansal İşlem Geçmişi'}</h1>
        </div>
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

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Misafir Toplam Ödeme</div>
          <div class="stat-value">${this.formatPrice(totalSpent)}</div>
          <div class="stat-sub">Onaylı & Tamamlanan İşlemler</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Toplam İade Alınan Tutar</div>
          <div class="stat-value">${this.formatPrice(totalRefunded)}</div>
          <div class="stat-sub" style="color:var(--amber-600);">İptal Politikası İadeleri</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Ev Sahibi Net Kazanç</div>
          <div class="stat-value">${this.formatPrice(totalHostNet)}</div>
          <div class="stat-sub">Komisyon ve Vergi Sonrası Net</div>
        </div>
      </div>

      ${(!isHost || activeTab === 'guest') ? `
      <!-- Misafir Fatura ve Dekont Geçmişi -->
      <div class="panel-card">
        <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">${isHost ? 'Kendi Konaklama Ödemelerim' : '🧾 Misafir Ödeme Dekontları ve Fatura Geçmişi'} (${guestTx.length})</h2>
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Fatura / İşlem No</th>
                <th>İlan & Tarihler</th>
                <th>Kart Bilgisi</th>
                <th>Fiyat Dökümü (Konaklama + Temizlik + Hizmet + Vergi)</th>
                <th>Toplam Tutar</th>
                <th>Ödeme Durumu</th>
                <th>Dekont</th>
              </tr>
            </thead>
            <tbody>
              ${guestTx.map(r => {
                const p = r.payment;
                return `
                  <tr>
                    <td>
                      <strong>${this.escapeHtml(p.invoiceNo)}</strong><br/>
                      <span style="font-size:0.75rem;color:var(--slate-500);">${this.escapeHtml(p.transactionCode)}</span>
                    </td>
                    <td>
                      <strong>${this.escapeHtml(r.listingTitle)}</strong><br/>
                      <span style="font-size:0.75rem;color:var(--slate-500);">${r.checkIn} → ${r.checkOut} (${r.nights} gece)</span>
                    </td>
                    <td>${this.escapeHtml(p.cardBrand)} • ${this.escapeHtml(p.cardMasked)} (${p.installments} Taksit)</td>
                    <td style="font-size:0.78rem;">
                      Konaklama: ${this.formatPrice(r.accommodationTotal)} | Temizlik: ${this.formatPrice(r.cleaningFee)}<br/>
                      Hizmet: ${this.formatPrice(r.serviceFee)} | KDV/Vergi: ${this.formatPrice(r.taxAmount)}
                    </td>
                    <td><strong>${this.formatPrice(p.amount)}</strong></td>
                    <td>
                      <span class="status-pill ${p.paymentStatus}">
                        ${p.paymentStatus === 'paid' ? '✅ Ödendi' : p.paymentStatus === 'refunded' ? '↩️ İade Edildi' : '✕ Başarısız'}
                      </span>
                    </td>
                    <td>
                      <button class="btn btn-outline btn-sm" onclick="app.openInvoiceModal(${r.id})">🧾 Fatura Görüntüle</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
      ` : ''}

      ${(isHost && activeTab === 'host') ? `
      <!-- Ev Sahibi Net Kazanç Dökümü -->
      <div class="panel-card">
        <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">Mülk Gelirleri ve Hakedişler (${hostTx.length})</h2>
        ${hostTx.length === 0 ? `<p style="color:var(--slate-500);">Ev sahibi rolüne geçerek veya ilan ekleyerek kazanç dökümlerini görüntüleyebilirsiniz.</p>` : `
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Rezervasyon</th>
                  <th>Mülk</th>
                  <th>Misafir</th>
                  <th>Brüt Tahsilat</th>
                  <th>Vergi (%10)</th>
                  <th>Platform Komisyonu</th>
                  <th>Ev Sahibi Net Kazanç</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody>
                  ${hostTx.map(r => {
                    const payStatusMap = { paid: '✅ Ödendi', refunded: '↩️ İade Edildi', pending: '⏳ Bekliyor', failed: '✕ Başarısız' };
                    return `
                    <tr>
                      <td><strong>${this.escapeHtml(r.reservationCode)}</strong></td>
                      <td>${this.escapeHtml(r.listingTitle)}</td>
                      <td>${this.escapeHtml(r.guestName)}</td>
                      <td>${this.formatPrice(r.totalPrice)}</td>
                      <td>${this.formatPrice(r.taxAmount)}</td>
                      <td>${this.formatPrice(r.payment.platformCommission)}</td>
                      <td><strong style="color:var(--emerald-600);font-size:0.95rem;">${this.formatPrice(r.hostNetPayout)}</strong></td>
                      <td><span class="status-pill ${r.payment.paymentStatus}">${payStatusMap[r.payment.paymentStatus] || '✅ Ödendi'}</span></td>
                    </tr>
                  `;}).join('')}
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
  },

  // ===========================================================================
  // MODÜL 7: MESAJLAŞMA MODÜLÜ (MİSAFİR <-> EV SAHİBİ SOHBET VE ARŞİVLEME)
  // ===========================================================================
  renderMessagesView() {
    const allThreads = this.state.threads || [];
    const filteredThreads = allThreads.filter(t => Boolean(t.archived) === Boolean(this.state.showArchivedThreads));
    const activeThread = filteredThreads.find(t => t.threadKey === this.state.activeThreadKey) || filteredThreads[0] || null;

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">💬 Misafir ↔ Ev Sahibi Mesajlaşma Merkezi</h1>
          <p style="color:var(--slate-500);">Rezervasyon öncesi ve sonrası mülk hakkında doğrudan soru sorun, yazışma geçmişinizi inceleyin ve arşivleyin.</p>
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn ${!this.state.showArchivedThreads ? 'btn-dark' : 'btn-outline'} btn-sm" onclick="app.state.showArchivedThreads=false; app.renderAll()">
            📥 Aktif Sohbetler (${allThreads.filter(t => !t.archived).length})
          </button>
          <button class="btn ${this.state.showArchivedThreads ? 'btn-dark' : 'btn-outline'} btn-sm" onclick="app.state.showArchivedThreads=true; app.renderAll()">
            🗄️ Arşivlenenler (${allThreads.filter(t => t.archived).length})
          </button>
        </div>
      </div>

      <div class="chat-container">
        <div class="chat-sidebar">
          <div style="padding:14px 16px;border-bottom:1px solid var(--slate-200);font-weight:800;font-size:0.88rem;">
            Sohbet Listesi (${filteredThreads.length})
          </div>
          <div style="overflow-y:auto;flex:1;">
            ${filteredThreads.length === 0 ? `
              <div style="padding:24px;text-align:center;color:var(--slate-500);font-size:0.86rem;">Bu sekmede sohbet bulunmuyor.</div>
            ` : filteredThreads.map(t => `
              <div class="chat-thread-item ${activeThread && activeThread.threadKey === t.threadKey ? 'active' : ''}"
                   onclick="app.state.activeThreadKey='${t.threadKey}'; app.renderAll()">
                <img src="${this.escapeHtml(t.counterpart.avatar)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover;" />
                <div style="flex:1;overflow:hidden;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:0.88rem;">${this.escapeHtml(t.counterpart.name)}</strong>
                    <span style="font-size:0.7rem;color:var(--slate-400);">${t.lastMessageAt.slice(11, 16)}</span>
                  </div>
                  <div style="font-size:0.75rem;color:var(--brand);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    🏠 ${this.escapeHtml(t.listingTitle)}
                  </div>
                  <div style="font-size:0.8rem;color:var(--slate-600);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">
                    ${this.escapeHtml(t.lastMessagePreview)}
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="chat-main">
          ${!activeThread ? `
            <div style="margin:auto;text-align:center;color:var(--slate-500);padding:24px;">
              <div style="font-size:2.4rem;margin-bottom:8px;">💬</div>
              <p>Görüntülemek için soldan bir sohbet seçin veya ilan detayından "Ev Sahibine Soru Sor" butonunu kullanın.</p>
            </div>
          ` : `
            <div style="padding:14px 20px;border-bottom:1px solid var(--slate-200);display:flex;justify-content:space-between;align-items:center;background:#fff;">
              <div style="display:flex;align-items:center;gap:12px;">
                <img src="${this.escapeHtml(activeThread.listingCover)}" style="width:48px;height:48px;border-radius:10px;object-fit:cover;" />
                <div>
                  <div style="font-weight:800;font-size:0.95rem;">${this.escapeHtml(activeThread.counterpart.name)}</div>
                  <div style="font-size:0.78rem;color:var(--slate-500);cursor:pointer;" onclick="app.navigate('listing-detail', ${activeThread.listingId})">
                    📍 ${this.escapeHtml(activeThread.listingTitle)} (${this.escapeHtml(activeThread.listingLocation)}) →
                  </div>
                </div>
              </div>
              <button class="btn btn-outline btn-sm" onclick="app.toggleArchiveThread('${activeThread.threadKey}', ${!activeThread.archived})">
                ${activeThread.archived ? '📤 Arşivden Çıkar' : '🗄️ Sohbeti Arşivle'}
              </button>
            </div>

            <div class="chat-messages-area">
              ${activeThread.messages.map(m => `
                <div class="msg-bubble ${m.isMine ? 'mine' : 'theirs'}">
                  <div style="font-size:0.72rem;font-weight:700;opacity:0.8;margin-bottom:3px;">
                    ${this.escapeHtml(m.senderName)} • ${m.createdAt.slice(0, 16).replace('T', ' ')}
                  </div>
                  <div>${this.escapeHtml(m.content)}</div>
                </div>
              `).join('')}
            </div>

            <form style="padding:14px 18px;border-top:1px solid var(--slate-200);display:flex;gap:10px;background:#fff;"
                  onsubmit="event.preventDefault(); app.sendChatReply(${activeThread.listingId}, ${activeThread.counterpart.id}, this.messageText)">
              <input type="text" name="messageText" class="form-control" required placeholder="Mesajınızı yazın ve Enter'a basın..." />
              <button type="submit" class="btn btn-primary">Gönder ➤</button>
            </form>
          `}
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
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async toggleArchiveThread(threadKey, archived) {
    try {
      const res = await this.api(`/api/messages/thread/${encodeURIComponent(threadKey)}/archive`, {
        method: 'PUT',
        body: JSON.stringify({ archived })
      });
      this.toast(res.message, 'success');
      await this.loadMessages();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  // ===========================================================================
  // MODÜL 2: İLAN YÖNETİMİ MODÜLÜ VE 5 ADIMLI İLAN OLUŞTURMA SİHİRBAZI
  // ===========================================================================
  renderHostDashboardView() {
    const u = this.state.user;
    if (!u || u.role !== 'host') {
      return `
        <div class="panel-card" style="text-align:center;padding:48px;">
          <h3>🏠 Bu modül yalnızca Ev Sahibi / Otel İşletmesi (Host) hesaplarına açıktır</h3>
          <p style="color:var(--slate-500);margin:10px 0 18px;">İlan oluşturmak, fotoğraf galerisi ve fiyat/müsaitlik takvimi yönetmek için lütfen Ev Sahibi Giriş Sisteminden oturum açınız.</p>
          <button class="btn btn-dark" onclick="app.openAuthPortal('host', 'login')">🏠 Ev Sahibi Giriş Ekranına Git</button>
        </div>
      `;
    }

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">🏠 Ev Sahibi İlan ve Takvim Yönetim Merkezi</h1>
          <p style="color:var(--slate-500);">Mülklerinizi oluşturun, fotoğraf galerisini ve vitrin görselini düzenleyin, dönemsel fiyat çarpanlarını ve takvim müsaitliğini yönetin.</p>
        </div>
        <button class="btn btn-primary" onclick="app.navigate('wizard', null)">+ Yeni İlan Oluşturma Sihirbazı</button>
      </div>

      <div id="hostListingsContainer">
        ${this.renderHostListingsTable()}
      </div>
    `;
  },

  renderHostListingsTable() {
    const myId = this.state.user.id;
    const isAdmin = this.state.user.role === 'admin';
    const myListings = (this.state.listings || []).filter(l => isAdmin || l.hostId === myId);

    return `
      <div class="panel-card">
        <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">Yayındaki ve Yönetilen Mülkler (${myListings.length})</h2>
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Vitrin</th>
                <th>İlan Başlığı & Konum</th>
                <th>Mülk Tipi</th>
                <th>Gecelik Taban Fiyat</th>
                <th>Dönemsel Çarpan / Kapalı Gün</th>
                <th>Durum</th>
                <th>İşlemler (Düzenle / Pasife Al / Sil)</th>
              </tr>
            </thead>
            <tbody>
              ${myListings.map(l => `
                <tr>
                  <td><img src="${this.escapeHtml(l.coverPhoto)}" style="width:76px;height:54px;border-radius:8px;object-fit:cover;" /></td>
                  <td>
                    <strong style="cursor:pointer;" onclick="app.navigate('listing-detail', ${l.id})">${this.escapeHtml(l.title)}</strong><br/>
                    <span style="font-size:0.76rem;color:var(--slate-500);">📍 ${this.escapeHtml(l.district)}, ${this.escapeHtml(l.city)}</span>
                  </td>
                  <td><span class="mini-tag">${this.escapeHtml(l.categoryLabel)}</span></td>
                  <td><strong>${this.formatPrice(l.basePrice)}</strong></td>
                  <td style="font-size:0.78rem;">
                    ${(l.seasonalMultipliers || []).length} sezon kuralı<br/>
                    ${(l.blockedDates || []).length} kapalı gün, ${(l.bookedDates || []).length} rezerve gün
                  </td>
                  <td>
                    <span class="status-pill ${l.status}">
                      ${l.status === 'active' ? 'Yayında (Aktif)' : l.status === 'paused' ? 'Pasif (Yayından Kaldırıldı)' : l.status}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button class="btn btn-outline btn-sm" onclick="app.navigate('wizard', ${l.id})">✏️ İlanı Düzenle</button>
                      <button class="btn btn-outline btn-sm" onclick="app.toggleListingPause(${l.id}, '${l.status}')">
                        ${l.status === 'active' ? '⏸️ Pasife Al' : '▶️ Yayına Al'}
                      </button>
                      <button class="btn btn-danger btn-sm" onclick="app.deleteListingConfirm(${l.id})">🗑️ Sil</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  async toggleListingPause(listingId, currentStatus) {
    const nextStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      await this.api(`/api/listings/${listingId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      this.toast(nextStatus === 'active' ? 'İlan tekrar yayına alındı!' : 'İlan geçici olarak pasife alındı.', 'success');
      const allRes = await this.api('/api/listings?includeAll=true');
      this.state.listings = allRes.listings || [];
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async deleteListingConfirm(listingId) {
    try {
      const res = await this.api(`/api/listings/${listingId}`, { method: 'DELETE' });
      this.toast(res.message, 'success');
      await this.refreshAllData();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  initWizard(listingId = null) {
    this.state.wizardStep = 1;
    if (listingId) {
      const existing = (this.state.listings || []).find(l => l.id === listingId) || this.state.selectedListing;
      if (existing) {
        this.state.wizardData = JSON.parse(JSON.stringify(existing));
        return;
      }
    }
    this.state.wizardData = {
      id: null,
      title: '',
      description: '',
      propertyType: 'villa',
      city: 'Antalya',
      district: 'Kaş',
      neighborhood: 'Kalkan',
      address: 'Kalkan Kalamar Koyu Vadi Sok. No:12 Kaş / Antalya',
      basePrice: 5500,
      cleaningFee: 750,
      maxAdults: 4,
      maxChildren: 2,
      bedrooms: 2,
      beds: 3,
      bathrooms: 2,
      cancellationPolicy: 'esnek',
      amenities: ['wifi', 'pool', 'ac', 'parking', 'kitchen', 'sea_view'],
      photos: [
        { id: 'wp1', url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', caption: 'Ön Cephe ve Havuz Terası', isCover: true },
        { id: 'wp2', url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80', caption: 'Modern İç Mekan ve Salon', isCover: false }
      ],
      seasonalMultipliers: [
        { id: 'ws1', label: 'Yaz Yüksek Sezon Çarpanı', startDate: '2026-06-15', endDate: '2026-09-15', multiplier: 1.35 }
      ],
      blockedDates: ['2026-11-28', '2026-11-29'],
      status: 'active'
    };
  },

  renderListingWizardView() {
    const w = this.state.wizardData;
    if (!w) return '';
    const step = this.state.wizardStep;

    const steps = [
      { n: 1, title: '1. Mülk Tipi & Temel Bilgiler' },
      { n: 2, title: '2. Adres & Kapasite' },
      { n: 3, title: '3. Olanaklar (Wi-Fi, Havuz...)' },
      { n: 4, title: '4. Fotoğraf & Vitrin Yönetimi' },
      { n: 5, title: '5. Fiyat, Sezon Çarpanı & Takvim' }
    ];

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <div>
          <h1 style="font-size:1.55rem;font-weight:800;">
            ${w.id ? `✏️ İlan Düzenleme Sihirbazı (#${w.id})` : '✨ Yeni İlan Oluşturma Sihirbazı'}
          </h1>
          <p style="color:var(--slate-500);">Adım adım mülk detaylarını, medya galerisini ve dinamik fiyat/müsaitlik kurallarını yapılandırın.</p>
        </div>
        <button class="btn btn-outline" onclick="app.navigate('host')">← Ev Sahibi Paneline Dön</button>
      </div>

      <div class="wizard-steps">
        ${steps.map(s => `
          <div class="wizard-step-tab ${step === s.n ? 'active' : ''}" onclick="app.state.wizardStep=${s.n}; app.renderAll()">
            <span>${s.title}</span>
          </div>
        `).join('')}
      </div>

      <div class="panel-card">
        ${step === 1 ? `
          <h3 style="margin-bottom:14px;">Adım 1: Mülk Kategorisi, Başlık ve Açıklama</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Mülk Tipi (Konut / Otel Kategorisi)</label>
              <select class="form-control" onchange="app.state.wizardData.propertyType = this.value">
                <option value="villa" ${w.propertyType === 'villa' ? 'selected' : ''}>🏡 Müstakil Villa</option>
                <option value="daire" ${w.propertyType === 'daire' ? 'selected' : ''}>🏢 Rezidans & Daire</option>
                <option value="otel_odasi" ${w.propertyType === 'otel_odasi' ? 'selected' : ''}>🏨 Butik Otel Odası</option>
                <option value="bungalov" ${w.propertyType === 'bungalov' ? 'selected' : ''}>🌲 Doğa & Bungalov</option>
                <option value="paylasimli_oda" ${w.propertyType === 'paylasimli_oda' ? 'selected' : ''}>🛏️ Paylaşımlı Oda</option>
              </select>
            </div>
            <div class="form-group">
              <label>İptal ve İade Politikası</label>
              <select class="form-control" onchange="app.state.wizardData.cancellationPolicy = this.value">
                <option value="esnek" ${w.cancellationPolicy === 'esnek' ? 'selected' : ''}>Esnek İptal (%100 Tam İade)</option>
                <option value="orta" ${w.cancellationPolicy === 'orta' ? 'selected' : ''}>Orta Esneklik (%75 İade)</option>
                <option value="kati" ${w.cancellationPolicy === 'kati' ? 'selected' : ''}>Katı Politika (%50 İade)</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>İlan Başlığı</label>
            <input type="text" class="form-control" placeholder="Örn: Kalkan Deniz Manzaralı Özel Havuzlu Taş Villa" value="${this.escapeHtml(w.title)}" oninput="app.state.wizardData.title = this.value" />
          </div>
          <div class="form-group">
            <label>Detaylı Mülk Açıklaması</label>
            <textarea rows="4" class="form-control" placeholder="Mülkün mimarisi, manzarası, ulaşım imkanları ve konuklara sunduğu deneyimi anlatın..." oninput="app.state.wizardData.description = this.value">${this.escapeHtml(w.description)}</textarea>
          </div>
        ` : ''}

        ${step === 2 ? `
          <h3 style="margin-bottom:14px;">Adım 2: Konum, Adres ve Misafir/Oda Kapasitesi</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Şehir (İl)</label>
              <input type="text" class="form-control" value="${this.escapeHtml(w.city)}" oninput="app.state.wizardData.city = this.value" />
            </div>
            <div class="form-group">
              <label>İlçe</label>
              <input type="text" class="form-control" value="${this.escapeHtml(w.district)}" oninput="app.state.wizardData.district = this.value" />
            </div>
            <div class="form-group">
              <label>Mahalle / Bölge</label>
              <input type="text" class="form-control" value="${this.escapeHtml(w.neighborhood || '')}" oninput="app.state.wizardData.neighborhood = this.value" />
            </div>
          </div>
          <div class="form-group">
            <label>Açık Adres</label>
            <input type="text" class="form-control" value="${this.escapeHtml(w.address)}" oninput="app.state.wizardData.address = this.value" />
          </div>
          <div class="form-grid" style="grid-template-columns:repeat(5,1fr);">
            <div class="form-group">
              <label>Maks. Yetişkin</label>
              <input type="number" min="1" class="form-control" value="${w.maxAdults}" oninput="app.state.wizardData.maxAdults = Number(this.value)" />
            </div>
            <div class="form-group">
              <label>Maks. Çocuk</label>
              <input type="number" min="0" class="form-control" value="${w.maxChildren}" oninput="app.state.wizardData.maxChildren = Number(this.value)" />
            </div>
            <div class="form-group">
              <label>Yatak Odası</label>
              <input type="number" min="1" class="form-control" value="${w.bedrooms}" oninput="app.state.wizardData.bedrooms = Number(this.value)" />
            </div>
            <div class="form-group">
              <label>Yatak Sayısı</label>
              <input type="number" min="1" class="form-control" value="${w.beds}" oninput="app.state.wizardData.beds = Number(this.value)" />
            </div>
            <div class="form-group">
              <label>Banyo Sayısı</label>
              <input type="number" min="1" class="form-control" value="${w.bathrooms}" oninput="app.state.wizardData.bathrooms = Number(this.value)" />
            </div>
          </div>
        ` : ''}

        ${step === 3 ? `
          <h3 style="margin-bottom:14px;">Adım 3: İlan Detayları ve Sunulan Fiziksel Olanaklar</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;">
            ${Object.entries(AMENITY_META).map(([key, meta]) => {
              const checked = (w.amenities || []).includes(key);
              return `
                <div onclick="app.toggleWizardAmenity('${key}')"
                     style="padding:12px 14px;border-radius:12px;border:2px solid ${checked ? 'var(--brand)' : 'var(--slate-200)'};background:${checked ? 'var(--brand-soft)' : '#fff'};cursor:pointer;display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:0.86rem;">
                  <span>${meta.icon} ${meta.label}</span>
                  <span>${checked ? '✅' : '＋'}</span>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}

        ${step === 4 ? `
          <h3 style="margin-bottom:8px;">Adım 4: Fotoğraf ve Medya Yönetimi (Çoklu Yükleme, Sıralama ve Vitrin Görseli)</h3>
          <p style="font-size:0.84rem;color:var(--slate-500);margin-bottom:16px;">Görsel URL'si ekleyebilir veya bilgisayarınızdan dosya yükleyebilir, galeri sıralamasını yukarı/aşağı taşıyabilir ve vitrin (kapak) fotoğrafını belirleyebilirsiniz.</p>

          <div style="display:flex;gap:10px;margin-bottom:18px;flex-wrap:wrap;">
            <input type="text" id="newPhotoUrl" class="form-control" style="flex:2;" placeholder="Fotoğraf URL'si (https://images.unsplash.com/...)" />
            <input type="text" id="newPhotoCaption" class="form-control" style="flex:1;" placeholder="Fotoğraf açıklaması (Örn: Havuz Terası)" />
            <button type="button" class="btn btn-dark" onclick="app.addWizardPhotoUrl()">+ Galeriye Ekle</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            ${(w.photos || []).map((p, idx) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px;border:1px solid var(--slate-200);border-radius:12px;background:${p.isCover ? 'var(--brand-soft)' : '#fff'};">
                <div style="display:flex;align-items:center;gap:12px;">
                  <img src="${this.escapeHtml(p.url)}" style="width:92px;height:64px;border-radius:8px;object-fit:cover;" />
                  <div>
                    <div style="font-weight:800;font-size:0.9rem;">
                      #${idx + 1} — ${this.escapeHtml(p.caption || 'Mülk Fotoğrafı')}
                      ${p.isCover ? `<span class="status-pill active" style="margin-left:6px;">★ Vitrin Görseli</span>` : ''}
                    </div>
                    <div style="font-size:0.75rem;color:var(--slate-500);max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${this.escapeHtml(p.url)}</div>
                  </div>
                </div>
                <div style="display:flex;gap:6px;">
                  ${!p.isCover ? `<button class="btn btn-outline btn-sm" onclick="app.setWizardCoverPhoto(${idx})">★ Vitrin Yap</button>` : ''}
                  <button class="btn btn-outline btn-sm" onclick="app.moveWizardPhoto(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>↑ Yukarı</button>
                  <button class="btn btn-outline btn-sm" onclick="app.moveWizardPhoto(${idx}, 1)" ${idx === w.photos.length - 1 ? 'disabled' : ''}>↓ Aşağı</button>
                  <button class="btn btn-danger btn-sm" onclick="app.removeWizardPhoto(${idx})">🗑️</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${step === 5 ? `
          <h3 style="margin-bottom:14px;">Adım 5: Fiyat ve Müsaitlik Yönetimi (Taban Fiyat, Dönemsel Çarpanlar ve Takvim Kapatma)</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Gecelik Taban Fiyat (₺)</label>
              <input type="number" class="form-control" value="${w.basePrice}" oninput="app.state.wizardData.basePrice = Number(this.value)" />
            </div>
            <div class="form-group">
              <label>Temizlik Bedeli (₺)</label>
              <input type="number" class="form-control" value="${w.cleaningFee}" oninput="app.state.wizardData.cleaningFee = Number(this.value)" />
            </div>
          </div>

          <div style="border-top:1px solid var(--slate-200);padding-top:16px;margin-top:10px;">
            <h4 style="margin-bottom:10px;">📈 Dönemsel Fiyat Çarpanları (Sezon / Yılbaşı / Bayram)</h4>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
              <input type="text" id="seasonLabel" class="form-control" style="flex:1.4;" placeholder="Dönem Adı (Örn: Yılbaşı Dönemi)" />
              <input type="date" id="seasonStart" class="form-control" style="flex:1;" value="2026-12-25" />
              <input type="date" id="seasonEnd" class="form-control" style="flex:1;" value="2027-01-03" />
              <input type="number" id="seasonMult" step="0.05" class="form-control" style="width:120px;" value="1.35" placeholder="Çarpan (1.35)" />
              <button type="button" class="btn btn-dark btn-sm" onclick="app.addWizardSeasonMultiplier()">+ Dönem Çarpanı Ekle</button>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
              ${(w.seasonalMultipliers || []).map((s, idx) => `
                <span class="status-pill pending" style="padding:6px 12px;">
                  ${this.escapeHtml(s.label)} (${s.startDate} → ${s.endDate} | x${s.multiplier})
                  <button onclick="app.removeWizardSeason(${idx})" style="border:none;background:transparent;cursor:pointer;margin-left:6px;font-weight:800;">✕</button>
                </span>
              `).join('')}
            </div>
          </div>

          <div style="border-top:1px solid var(--slate-200);padding-top:16px;">
            <h4 style="margin-bottom:6px;">📅 Takvim Üzerinden Günleri Açık / Kapalı (Bloklu) Konuma Getirme (Kasım 2026)</h4>
            <p style="font-size:0.82rem;color:var(--slate-500);margin-bottom:10px;">Kapalı yapmak veya tekrar açmak istediğiniz günlerin üzerine tıklayın.</p>
            <div class="calendar-grid">
              ${Array.from({ length: 30 }, (_, i) => {
                const day = i + 1;
                const dStr = `2026-11-${String(day).padStart(2, '0')}`;
                const isBlocked = (w.blockedDates || []).includes(dStr);
                return `
                  <div class="cal-day ${isBlocked ? 'blocked' : ''}" onclick="app.toggleWizardBlockedDate('${dStr}')">
                    <div>${day} Kas</div>
                    <div style="font-size:0.65rem;">${isBlocked ? '🔒 Kapalı' : '🟢 Açık'}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <div style="display:flex;justify-content:space-between;margin-top:24px;padding-top:16px;border-top:1px solid var(--slate-200);">
          <button class="btn btn-outline" ${step === 1 ? 'disabled' : ''} onclick="app.state.wizardStep--; app.renderAll()">← Önceki Adım</button>
          <div style="display:flex;gap:10px;">
            ${step < 5 ? `
              <button class="btn btn-primary" onclick="app.state.wizardStep++; app.renderAll()">Sonraki Adım →</button>
            ` : `
              <button class="btn btn-primary" onclick="app.saveWizardListing()">✅ İlanı Kaydet ve Yayınla</button>
            `}
          </div>
        </div>
      </div>
    `;
  },

  toggleWizardAmenity(key) {
    const arr = this.state.wizardData.amenities || [];
    const idx = arr.indexOf(key);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(key);
    this.renderAll();
  },

  addWizardPhotoUrl() {
    const urlEl = document.getElementById('newPhotoUrl');
    const capEl = document.getElementById('newPhotoCaption');
    const url = (urlEl && urlEl.value.trim()) || 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80';
    const caption = (capEl && capEl.value.trim()) || 'Mülk Görseli';
    const photos = this.state.wizardData.photos || [];
    photos.push({
      id: `p_${Date.now()}`,
      url,
      caption,
      isCover: photos.length === 0
    });
    this.renderAll();
  },

  setWizardCoverPhoto(index) {
    this.state.wizardData.photos.forEach((p, idx) => {
      p.isCover = idx === index;
    });
    this.renderAll();
  },

  moveWizardPhoto(index, dir) {
    const photos = this.state.wizardData.photos;
    const target = index + dir;
    if (target < 0 || target >= photos.length) return;
    const temp = photos[index];
    photos[index] = photos[target];
    photos[target] = temp;
    this.renderAll();
  },

  removeWizardPhoto(index) {
    this.state.wizardData.photos.splice(index, 1);
    if (this.state.wizardData.photos.length > 0 && !this.state.wizardData.photos.some(p => p.isCover)) {
      this.state.wizardData.photos[0].isCover = true;
    }
    this.renderAll();
  },

  addWizardSeasonMultiplier() {
    const label = document.getElementById('seasonLabel').value.trim() || 'Özel Sezon';
    const startDate = document.getElementById('seasonStart').value;
    const endDate = document.getElementById('seasonEnd').value;
    const multiplier = Number(document.getElementById('seasonMult').value) || 1.25;
    this.state.wizardData.seasonalMultipliers.push({
      id: `s_${Date.now()}`,
      label,
      startDate,
      endDate,
      multiplier
    });
    this.renderAll();
  },

  removeWizardSeason(index) {
    this.state.wizardData.seasonalMultipliers.splice(index, 1);
    this.renderAll();
  },

  toggleWizardBlockedDate(dateStr) {
    const arr = this.state.wizardData.blockedDates || [];
    const idx = arr.indexOf(dateStr);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(dateStr);
    this.renderAll();
  },

  async saveWizardListing() {
    const w = this.state.wizardData;
    if (!w.title || !w.title.trim()) {
      this.toast('Lütfen ilan başlığını giriniz.', 'error');
      this.state.wizardStep = 1;
      this.renderAll();
      return;
    }
    try {
      if (w.id) {
        const res = await this.api(`/api/listings/${w.id}`, {
          method: 'PUT',
          body: JSON.stringify(w)
        });
        this.toast(res.message, 'success');
      } else {
        const res = await this.api('/api/listings', {
          method: 'POST',
          body: JSON.stringify(w)
        });
        this.toast(res.message, 'success');
      }
      await this.refreshAllData();
      this.navigate('host');
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  // ===========================================================================
  // MODÜL 1: E-OKUL TARZI AYRI MİSAFİR VE EV SAHİBİ GİRİŞ / KAYIT SİSTEMİ
  // ===========================================================================
  renderAuthView() {
    const p = this.state.authPortal || { guestMode: 'login', hostMode: 'login', focusRole: null };

    return `
      <div style="max-width:1120px;margin:0 auto;">
        <div style="text-align:center;margin-bottom:26px;">
          <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.02em;">StayNova Güvenli Giriş ve Kayıt Sistemi</h1>
          <p style="color:var(--slate-500);margin-top:6px;">Lütfen işlem yapmak istediğiniz hesap türüne göre ilgili giriş veya kayıt bölümünü seçiniz.</p>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(420px,1fr));gap:28px;align-items:start;">
          
          <!-- SOL PORTAL: MİSAFİR (KONUK) GİRİŞ VE KAYIT SİSTEMİ -->
          <div class="panel-card" style="padding:0;overflow:hidden;border:2px solid ${p.focusRole === 'guest' ? 'var(--brand)' : 'var(--slate-200)'};">
            <div style="background:linear-gradient(135deg,#ff385c 0%,#e01c44 100%);color:#fff;padding:22px 24px;">
              <div style="display:flex;align-items:center;gap:12px;">
                <div style="width:48px;height:48px;border-radius:14px;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;font-size:1.5rem;">👤</div>
                <div>
                  <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.06em;opacity:0.9;">TATİL VE KONAKLAMA PORTALI</div>
                  <h2 style="font-size:1.3rem;font-weight:800;">Misafir (Konuk) Giriş & Kayıt</h2>
                </div>
              </div>
              <p style="font-size:0.82rem;opacity:0.92;margin-top:8px;">Otel ve Airbnb ilanlarını rezerve etmek, favori listesi oluşturmak ve seyahatlerinizi yönetmek için kullanılır.</p>
            </div>

            <!-- Misafir Sekmeleri (Giriş / Kayıt) -->
            <div style="display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid var(--slate-200);background:var(--slate-50);">
              <button type="button" onclick="app.state.authPortal.guestMode='login'; app.renderAll()"
                      style="padding:13px;border:none;font-weight:800;font-size:0.88rem;cursor:pointer;background:${p.guestMode === 'login' ? '#fff' : 'transparent'};color:${p.guestMode === 'login' ? 'var(--brand)' : 'var(--slate-600)'};border-bottom:3px solid ${p.guestMode === 'login' ? 'var(--brand)' : 'transparent'};">
                🔑 Misafir Girişi
              </button>
              <button type="button" onclick="app.state.authPortal.guestMode='register'; app.renderAll()"
                      style="padding:13px;border:none;font-weight:800;font-size:0.88rem;cursor:pointer;background:${p.guestMode === 'register' ? '#fff' : 'transparent'};color:${p.guestMode === 'register' ? 'var(--brand)' : 'var(--slate-600)'};border-bottom:3px solid ${p.guestMode === 'register' ? 'var(--brand)' : 'transparent'};">
                ✨ Yeni Misafir Kaydı
              </button>
            </div>

            <div style="padding:24px;">
              ${p.guestMode === 'login' ? `
                <form onsubmit="event.preventDefault(); app.handleLoginSubmit(this, 'guest')">
                  <div class="form-group">
                    <label>Misafir E-Posta Adresi</label>
                    <input type="email" name="email" class="form-control" required placeholder="misafir@staynova.com" value="misafir@staynova.com" />
                  </div>
                  <div class="form-group">
                    <label>Misafir Şifresi</label>
                    <input type="password" name="password" class="form-control" required placeholder="••••••" value="123456" />
                  </div>
                  <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;">👤 Misafir Olarak Giriş Yap</button>
                </form>
                <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--slate-100);display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;">
                  <span style="color:var(--slate-500);">Örnek Misafir: <code>misafir@staynova.com</code> / <code>123456</code></span>
                  <button type="button" class="btn btn-outline btn-sm" onclick="app.openForgotPasswordModal()">Şifremi Unuttum</button>
                </div>
              ` : `
                <form onsubmit="event.preventDefault(); app.handleRegisterSubmit(this, 'guest')">
                  <div class="form-group">
                    <label>Adınız ve Soyadınız</label>
                    <input type="text" name="name" class="form-control" required placeholder="Örn: Deniz Yılmaz" />
                  </div>
                  <div class="form-grid" style="grid-template-columns:1fr 1fr;">
                    <div class="form-group">
                      <label>E-Posta Adresiniz</label>
                      <input type="email" name="email" class="form-control" required placeholder="adiniz@eposta.com" />
                    </div>
                    <div class="form-group">
                      <label>Telefon Numaranız</label>
                      <input type="text" name="phone" class="form-control" placeholder="+90 5XX XXX XX XX" />
                    </div>
                  </div>
                  <div class="form-grid" style="grid-template-columns:1fr 1fr;">
                    <div class="form-group">
                      <label>Şehir</label>
                      <input type="text" name="city" class="form-control" value="İstanbul" />
                    </div>
                    <div class="form-group">
                      <label>Şifre Belirleyin (En az 6 krk.)</label>
                      <input type="password" name="password" class="form-control" required minlength="6" placeholder="••••••" />
                    </div>
                  </div>
                  <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;">✨ Misafir Hesabımı Oluştur</button>
                </form>
              `}
            </div>
          </div>

          <!-- SAĞ PORTAL: EV SAHİBİ VE OTEL İŞLETMESİ GİRİŞ / KAYIT SİSTEMİ -->
          <div class="panel-card" style="padding:0;overflow:hidden;border:2px solid ${p.focusRole === 'host' ? 'var(--slate-900)' : 'var(--slate-200)'};">
            <div style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#fff;padding:22px 24px;">
              <div style="display:flex;align-items:center;gap:12px;">
                <div style="width:48px;height:48px;border-radius:14px;background:rgba(16,185,129,0.22);color:#6ee7b7;display:flex;align-items:center;justify-content:center;font-size:1.5rem;">🏠</div>
                <div>
                  <div style="font-size:0.72rem;font-weight:700;letter-spacing:0.06em;color:#6ee7b7;">MÜLK & OTEL YÖNETİM PORTALI</div>
                  <h2 style="font-size:1.3rem;font-weight:800;">Ev Sahibi & İşletme Giriş / Kayıt</h2>
                </div>
              </div>
              <p style="font-size:0.82rem;color:#cbd5e1;margin-top:8px;">Mülk ve otel ilanı yayınlamak, fiyat/takvim müsaitliği yönetmek, gelen rezervasyonları ve net kazançları takip etmek için kullanılır.</p>
            </div>

            <!-- Ev Sahibi Sekmeleri (Giriş / Kayıt) -->
            <div style="display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid var(--slate-200);background:var(--slate-50);">
              <button type="button" onclick="app.state.authPortal.hostMode='login'; app.renderAll()"
                      style="padding:13px;border:none;font-weight:800;font-size:0.88rem;cursor:pointer;background:${p.hostMode === 'login' ? '#fff' : 'transparent'};color:${p.hostMode === 'login' ? 'var(--slate-900)' : 'var(--slate-600)'};border-bottom:3px solid ${p.hostMode === 'login' ? 'var(--emerald-600)' : 'transparent'};">
                🔑 Ev Sahibi Girişi
              </button>
              <button type="button" onclick="app.state.authPortal.hostMode='register'; app.renderAll()"
                      style="padding:13px;border:none;font-weight:800;font-size:0.88rem;cursor:pointer;background:${p.hostMode === 'register' ? '#fff' : 'transparent'};color:${p.hostMode === 'register' ? 'var(--slate-900)' : 'var(--slate-600)'};border-bottom:3px solid ${p.hostMode === 'register' ? 'var(--emerald-600)' : 'transparent'};">
                🏢 Yeni Ev Sahibi Kaydı
              </button>
            </div>

            <div style="padding:24px;">
              ${p.hostMode === 'login' ? `
                <form onsubmit="event.preventDefault(); app.handleLoginSubmit(this, 'host')">
                  <div class="form-group">
                    <label>Ev Sahibi / İşletme E-Posta Adresi</label>
                    <input type="email" name="email" class="form-control" required placeholder="evsahibi@staynova.com" value="evsahibi@staynova.com" />
                  </div>
                  <div class="form-group">
                    <label>Ev Sahibi Şifresi</label>
                    <input type="password" name="password" class="form-control" required placeholder="••••••" value="123456" />
                  </div>
                  <button type="submit" class="btn btn-dark" style="width:100%;padding:12px;">🏠 Ev Sahibi Olarak Giriş Yap</button>
                </form>
                <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--slate-100);display:flex;justify-content:space-between;align-items:center;font-size:0.8rem;">
                  <span style="color:var(--slate-500);">Örnek Ev Sahibi: <code>evsahibi@staynova.com</code> / <code>123456</code></span>
                  <button type="button" class="btn btn-outline btn-sm" onclick="app.openForgotPasswordModal()">Şifremi Unuttum</button>
                </div>
              ` : `
                <form onsubmit="event.preventDefault(); app.handleRegisterSubmit(this, 'host')">
                  <div class="form-group">
                    <label>Ev Sahibi Ad Soyad veya Otel İşletme Adı</label>
                    <input type="text" name="name" class="form-control" required placeholder="Örn: Kaya Butik Otel / Ahmet Kaya" />
                  </div>
                  <div class="form-grid" style="grid-template-columns:1fr 1fr;">
                    <div class="form-group">
                      <label>Kurumsal / Kişisel E-Posta</label>
                      <input type="email" name="email" class="form-control" required placeholder="isletme@eposta.com" />
                    </div>
                    <div class="form-group">
                      <label>İletişim Telefonu</label>
                      <input type="text" name="phone" class="form-control" placeholder="+90 5XX XXX XX XX" />
                    </div>
                  </div>
                  <div class="form-grid" style="grid-template-columns:1fr 1fr;">
                    <div class="form-group">
                      <label>Faaliyet Şehri</label>
                      <input type="text" name="city" class="form-control" value="Antalya" />
                    </div>
                    <div class="form-group">
                      <label>Şifre Belirleyin (En az 6 krk.)</label>
                      <input type="password" name="password" class="form-control" required minlength="6" placeholder="••••••" />
                    </div>
                  </div>
                  <button type="submit" class="btn btn-dark" style="width:100%;padding:12px;">🏢 Ev Sahibi / İşletme Kaydını Tamamla</button>
                </form>
              `}
            </div>
          </div>

        </div>
      </div>
    `;
  },

  async handleLoginSubmit(form, expectedRole = null) {
    const fd = new FormData(form);
    try {
      const res = await this.api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: fd.get('email'),
          password: fd.get('password'),
          expectedRole,
          reactivate: true
        })
      });
      this.state.token = res.token;
      this.state.user = res.user;
      this.state.jwtInfo = res.jwtInfo;
      localStorage.setItem('staynova_jwt', res.token);
      this.toast(res.message, 'success');
      await this.refreshAllData();
      if (res.user.role === 'host') {
        this.navigate('host');
      } else {
        this.navigate('explore');
      }
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async handleRegisterSubmit(form, fixedRole = 'guest') {
    const fd = new FormData(form);
    try {
      const res = await this.api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone') || '',
          city: fd.get('city') || 'İstanbul',
          password: fd.get('password'),
          role: fixedRole
        })
      });
      this.state.token = res.token;
      this.state.user = res.user;
      this.state.jwtInfo = res.jwtInfo;
      localStorage.setItem('staynova_jwt', res.token);
      this.toast(res.message, 'success');
      await this.refreshAllData();
      if (res.user.role === 'host') {
        this.navigate('host');
      } else {
        this.navigate('explore');
      }
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  openForgotPasswordModal() {
    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:480px;">
          <h3 style="margin-bottom:8px;">🔄 Şifre Sıfırlama İşlemi</h3>
          <p style="font-size:0.84rem;color:var(--slate-500);margin-bottom:14px;">E-posta adresinize 6 haneli tek kullanımlık sıfırlama kodu gönderilir.</p>
          <div class="form-group">
            <label>Kayıtlı E-Posta Adresiniz</label>
            <div style="display:flex;gap:8px;">
              <input type="email" id="resetEmailInput" class="form-control" value="misafir@staynova.com" />
              <button type="button" class="btn btn-dark btn-sm" onclick="app.requestPasswordResetCode()">Kod Gönder</button>
            </div>
          </div>
          <div id="resetStep2Area" style="display:none;margin-top:14px;padding-top:14px;border-top:1px solid var(--slate-200);">
            <div class="form-group">
              <label>6 Haneli Doğrulama Kodu</label>
              <input type="text" id="resetCodeInput" class="form-control" />
            </div>
            <div class="form-group">
              <label>Yeni Şifreniz</label>
              <input type="password" id="resetNewPassInput" class="form-control" value="123456" />
            </div>
            <button type="button" class="btn btn-primary" style="width:100%;" onclick="app.confirmPasswordReset()">Şifremi Sıfırla</button>
          </div>
        </div>
      </div>
    `;
  },

  async requestPasswordResetCode() {
    const email = document.getElementById('resetEmailInput').value;
    try {
      const res = await this.api('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      document.getElementById('resetStep2Area').style.display = 'block';
      document.getElementById('resetCodeInput').value = res.simulatedEmailCode;
      this.toast(`Doğrulama kodu oluşturuldu: ${res.simulatedEmailCode}`, 'success');
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async confirmPasswordReset() {
    const email = document.getElementById('resetEmailInput').value;
    const code = document.getElementById('resetCodeInput').value;
    const newPassword = document.getElementById('resetNewPassInput').value;
    try {
      const res = await this.api('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, code, newPassword })
      });
      this.closeModal();
      this.toast(res.message, 'success');
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  renderProfileView() {
    const u = this.state.user;
    if (!u) return this.renderAuthView();
    const prefs = u.preferences || {};

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">👤 Kullanıcı Profili, RBAC Yetkileri ve JWT Güvenlik Merkezi</h1>
          <p style="color:var(--slate-500);">Kişisel bilgilerinizi, profil fotoğrafınızı, bildirim/para birimi tercihlerinizi ve hesap işlemlerinizi yönetin.</p>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:24px;">
        <!-- Sol: Profil & Tercihler Formu -->
        <div class="panel-card">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">📝 Profil Bilgileri ve Tercihler</h2>
          <form onsubmit="event.preventDefault(); app.saveProfileForm(this)">
            <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px;">
              <img src="${this.escapeHtml(u.avatar)}" style="width:74px;height:74px;border-radius:50%;object-fit:cover;border:3px solid var(--brand);" />
              <div style="flex:1;">
                <label style="font-size:0.78rem;font-weight:700;">Profil Fotoğrafı URL</label>
                <input type="text" name="avatar" class="form-control" value="${this.escapeHtml(u.avatar)}" />
              </div>
            </div>

            <div class="form-grid">
              <div class="form-group">
                <label>Ad Soyad</label>
                <input type="text" name="name" class="form-control" required value="${this.escapeHtml(u.name)}" />
              </div>
              <div class="form-group">
                <label>Telefon Numarası</label>
                <input type="text" name="phone" class="form-control" value="${this.escapeHtml(u.phone)}" />
              </div>
              <div class="form-group">
                <label>Şehir</label>
                <input type="text" name="city" class="form-control" value="${this.escapeHtml(u.city)}" />
              </div>
              <div class="form-group">
                <label>Para Birimi Tercihi</label>
                <select name="currency" class="form-control">
                  <option value="TRY" ${prefs.currency === 'TRY' ? 'selected' : ''}>Türk Lirası (₺ TRY)</option>
                  <option value="EUR" ${prefs.currency === 'EUR' ? 'selected' : ''}>Euro (€ EUR)</option>
                  <option value="USD" ${prefs.currency === 'USD' ? 'selected' : ''}>ABD Doları ($ USD)</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Hakkımda / Biyografi</label>
              <textarea name="bio" rows="3" class="form-control">${this.escapeHtml(u.bio)}</textarea>
            </div>

            <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:16px;font-size:0.84rem;font-weight:600;">
              <label><input type="checkbox" name="emailNotifications" ${prefs.emailNotifications !== false ? 'checked' : ''} /> E-posta Bildirimleri</label>
              <label><input type="checkbox" name="smsNotifications" ${prefs.smsNotifications !== false ? 'checked' : ''} /> SMS Rezervasyon Uyarıları</label>
              <label><input type="checkbox" name="marketingNotifications" ${prefs.marketingNotifications ? 'checked' : ''} /> Kampanya & İndirim Duyuruları</label>
            </div>

            <button type="submit" class="btn btn-primary">💾 Profil ve Tercihleri Güncelle</button>
          </form>
        </div>

        <!-- Sağ: JWT Token Denetleyici, Şifre Güncelleme ve Hesap Dondurma/Silme -->
        <div>
          <div class="panel-card" style="background:var(--slate-900);color:#fff;">
            <h3 style="font-size:1rem;margin-bottom:8px;color:#6ee7b7;">🔐 Aktif JWT (JSON Web Token) & RBAC Denetimi</h3>
            <div style="font-size:0.78rem;color:#cbd5e1;margin-bottom:8px;">
              Aktif Rol: <strong style="color:#fff;">${u.role.toUpperCase()}</strong> | Algoritma: <strong>HS256 (HMAC-SHA256)</strong>
            </div>
            <pre style="background:rgba(255,255,255,0.06);padding:10px;border-radius:8px;font-size:0.72rem;overflow-x:auto;color:#fda4af;">${this.escapeHtml(JSON.stringify(this.state.jwtInfo || {}, null, 2))}</pre>
          </div>

          <div class="panel-card">
            <h3 style="font-size:1.05rem;margin-bottom:12px;">🔑 Şifre Güncelleme</h3>
            <form onsubmit="event.preventDefault(); app.updatePasswordForm(this)">
              <div class="form-group">
                <label>Mevcut Şifre (Demo varsayılan: 123456)</label>
                <input type="password" name="currentPassword" class="form-control" required value="123456" />
              </div>
              <div class="form-group">
                <label>Yeni Şifre</label>
                <input type="password" name="newPassword" class="form-control" required minlength="6" placeholder="En az 6 karakter" />
              </div>
              <button type="submit" class="btn btn-dark btn-sm">Şifreyi Güncelle</button>
            </form>
          </div>

          <div class="panel-card" style="border-color:#fecdd3;">
            <h3 style="font-size:1.05rem;color:var(--rose-600);margin-bottom:8px;">⚠️ Hesap İşlemleri (Dondurma & Kalıcı Silme)</h3>
            <p style="font-size:0.82rem;color:var(--slate-600);margin-bottom:12px;">Hesabınızı geçici olarak dondurabilir veya kalıcı olarak silebilirsiniz.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" onclick="app.handleAccountAction('freeze')">❄️ Hesabı Dondur</button>
              <button class="btn btn-danger btn-sm" onclick="app.handleAccountAction('delete')">🗑️ Hesabı Kalıcı Sil</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async saveProfileForm(form) {
    const fd = new FormData(form);
    try {
      const res = await this.api('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: fd.get('name'),
          phone: fd.get('phone'),
          city: fd.get('city'),
          avatar: fd.get('avatar'),
          bio: fd.get('bio'),
          preferences: {
            currency: fd.get('currency'),
            emailNotifications: fd.get('emailNotifications') === 'on',
            smsNotifications: fd.get('smsNotifications') === 'on',
            marketingNotifications: fd.get('marketingNotifications') === 'on'
          }
        })
      });
      this.state.user = res.user;
      if (res.token) {
        this.state.token = res.token;
        localStorage.setItem('staynova_jwt', res.token);
      }
      this.toast(res.message, 'success');
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async updatePasswordForm(form) {
    const fd = new FormData(form);
    try {
      const res = await this.api('/api/users/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: fd.get('currentPassword'),
          newPassword: fd.get('newPassword')
        })
      });
      this.toast(res.message, 'success');
      form.reset();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async handleAccountAction(action) {
    try {
      const res = await this.api('/api/users/account-status', {
        method: 'POST',
        body: JSON.stringify({ action })
      });
      this.toast(res.message, 'success');
      this.state.token = null;
      this.state.user = null;
      localStorage.removeItem('staynova_jwt');
      this.navigate('auth');
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  // ===========================================================================
  // MODÜL 9: ADMİN YÖNETİMİ MODÜLÜ (İSTATİSTİKLER, KULLANICI, İLAN, REZERVASYON, YORUM MODERASYONU)
  // ===========================================================================
  renderAdminView() {
    if (!this.state.user || this.state.user.role !== 'admin') {
      return `
        <div class="panel-card" style="text-align:center;padding:48px;">
          <h3>🛡️ Bu alan yalnızca Sistem Yöneticisi (Admin) rolüne açıktır</h3>
          <p style="color:var(--slate-500);margin:10px 0 18px;">Üst çubuktan tek tıkla "Admin (Selim)" rolüne geçerek tüm yönetim ve moderasyon araçlarını inceleyebilirsiniz.</p>
          <button class="btn btn-primary" onclick="app.quickDemoLogin('admin')">🛡️ Admin Oturumuna Geç</button>
        </div>
      `;
    }

    const d = this.state.adminData;
    if (!d) {
      this.loadAdminDashboard().then(() => this.renderAll());
      return `<div class="panel-card">Admin verileri yükleniyor...</div>`;
    }

    const s = d.stats;
    const maxRev = Math.max(...d.monthlyAnalytics.map(m => m.revenue), 1);

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">🛡️ Admin Yönetim, Moderasyon ve Sistem İstatistikleri Paneli</h1>
          <p style="color:var(--slate-500);">Kullanıcı RBAC yönetimi, ilan moderasyonu, rezervasyon denetimi, yorum/şikayet moderasyonu ve ciro raporlaması.</p>
        </div>
      </div>

      <!-- Sistem İstatistikleri Kartları -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Aktif İlan / Bekleyen</div>
          <div class="stat-value">${s.activeListingsCount} <span style="font-size:0.9rem;color:var(--amber-600);">(${s.pendingListingsCount} Onay Bekliyor)</span></div>
          <div class="stat-sub">İlan Moderasyon Havuzu</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Tamamlanan / Toplam Rezervasyon</div>
          <div class="stat-value">${s.completedReservationsCount} / ${s.totalReservationsCount}</div>
          <div class="stat-sub">Aktif Seyahat: ${s.activeReservationsCount}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Toplam Platform Cirosu</div>
          <div class="stat-value">${this.formatPrice(s.totalRevenue)}</div>
          <div class="stat-sub">Net Komisyon: ${this.formatPrice(s.platformNetCommission)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Kayıtlı Kullanıcı / Şikayetler</div>
          <div class="stat-value">${s.totalUsers} Kullanıcı</div>
          <div class="stat-sub" style="color:var(--rose-600);">${s.flaggedReviewsCount} Raporlanan Yorum</div>
        </div>
      </div>

      <!-- Ciro ve Kullanıcı Büyüme Grafikleri -->
      <div class="panel-card">
        <h2 style="font-size:1.1rem;font-weight:800;margin-bottom:14px;">📊 Aylık Platform Cirosu ve Kullanıcı Büyüme Grafiği (2026)</h2>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:14px;align-items:end;height:190px;padding:16px;background:var(--slate-50);border-radius:14px;">
          ${d.monthlyAnalytics.map(m => {
            const pct = Math.max(15, Math.round((m.revenue / maxRev) * 100));
            return `
              <div style="display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end;">
                <div style="font-size:0.72rem;font-weight:800;color:var(--slate-700);margin-bottom:4px;">${this.formatPrice(m.revenue)}</div>
                <div style="width:100%;max-width:54px;height:${pct}%;background:linear-gradient(180deg,var(--brand) 0%,#ff758f 100%);border-radius:8px 8px 0 0;"></div>
                <div style="font-size:0.76rem;font-weight:700;margin-top:6px;">${m.month}</div>
                <div style="font-size:0.68rem;color:var(--emerald-600);font-weight:700;">+${m.newUsers} üye</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 1. Kullanıcı Yönetimi -->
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
              ${d.users.map(u => {
                const roleTr = { guest: 'MİSAFİR', host: 'EV SAHİBİ', admin: 'YÖNETİCİ' }[u.role] || u.role.toUpperCase();
                const statusTr = { active: 'AKTİF', suspended: 'ASKIYA ALINDI', banned: 'ENGELLENDİ', frozen: 'DONDURULDU' }[u.status] || u.status.toUpperCase();
                return `
                <tr>
                  <td><strong>#${u.id} ${this.escapeHtml(u.name)}</strong></td>
                  <td>${this.escapeHtml(u.email)} (${this.escapeHtml(u.city)})</td>
                  <td><span class="role-badge ${u.role}">${roleTr}</span></td>
                  <td><span class="status-pill ${u.status}">${statusTr}</span></td>
                  <td>
                    <select class="form-control" style="padding:5px 8px;font-size:0.78rem;" onchange="app.adminUpdateUser(${u.id}, { role: this.value })">
                      <option value="guest" ${u.role === 'guest' ? 'selected' : ''}>Misafir</option>
                      <option value="host" ${u.role === 'host' ? 'selected' : ''}>Ev Sahibi</option>
                      <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Yönetici</option>
                    </select>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-outline btn-sm" onclick="app.adminUpdateUser(${u.id}, { status: 'active' })">✓ Aktif Et</button>
                      <button class="btn btn-outline btn-sm" onclick="app.adminUpdateUser(${u.id}, { status: 'suspended' })">⏸️ Askıya Al</button>
                      <button class="btn btn-danger btn-sm" onclick="app.adminUpdateUser(${u.id}, { status: 'banned' })">🚫 Engelle</button>
                    </div>
                  </td>
                </tr>
              `}).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 2. İlan Moderasyonu -->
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
              ${d.listings.map(l => {
                const lStatusTr = { active: 'AKTİF', pending_approval: 'ONAY BEKLİYOR', rejected: 'REDDEDİLDİ', paused: 'PASİF' }[l.status] || l.status.toUpperCase();
                return `
                <tr>
                  <td>
                    <strong style="cursor:pointer;" onclick="app.navigate('listing-detail', ${l.id})">#${l.id} ${this.escapeHtml(l.title)}</strong><br/>
                    <span style="font-size:0.74rem;color:var(--slate-500);">${this.escapeHtml(l.moderationNote || '')}</span>
                  </td>
                  <td>${this.escapeHtml(l.host ? l.host.name : '')}</td>
                  <td>${this.escapeHtml(l.district)}, ${this.escapeHtml(l.city)} • <strong>${this.formatPrice(l.basePrice)}</strong></td>
                  <td><span class="status-pill ${l.status}">${lStatusTr}</span></td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button class="btn btn-success btn-sm" onclick="app.adminModerateListing(${l.id}, 'active', 'Yönetici tarafından incelendi ve onaylandı.')">✓ Onayla</button>
                      <button class="btn btn-outline btn-sm" onclick="app.adminModerateListing(${l.id}, 'rejected', 'İlan kurallarına uymadığı için reddedildi.')">✕ Reddet</button>
                      <button class="btn btn-danger btn-sm" onclick="app.deleteListingConfirm(${l.id})">🗑️ Sil</button>
                    </div>
                  </td>
                </tr>
              `}).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 3. Rezervasyon Denetimi -->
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
              ${d.reservations.map(r => {
                const rStatusTr = { confirmed: '✓ ONAYLANDI', pending: '⏳ ONAY BEKLİYOR', completed: '✓ TAMAMLANDI', cancelled: '✕ İPTAL EDİLDİ', disputed: '⚠️ ANLAŞMAZLIK' }[r.status] || r.status.toUpperCase();
                return `
                <tr>
                  <td><strong>${this.escapeHtml(r.reservationCode)}</strong></td>
                  <td>${this.escapeHtml(r.listingTitle)}</td>
                  <td>${this.escapeHtml(r.guestName)} → ${this.escapeHtml(r.hostName)}</td>
                  <td>${r.checkIn} / ${r.checkOut}</td>
                  <td><strong>${this.formatPrice(r.totalPrice)}</strong></td>
                  <td><span class="status-pill ${r.status}">${rStatusTr}</span></td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                      ${r.status === 'completed' ? `
                        <span class="btn btn-success btn-sm" style="pointer-events:none;cursor:default;">✓ Tamamlandı</span>
                        <button class="btn btn-danger btn-sm" onclick="app.updateReservationStatus(${r.id}, 'cancelled', 'Yönetici anlaşmazlık müdahalesi ile %100 iadeli iptal edildi.')">⚖️ Tam İadeli İptal</button>
                      ` : r.status === 'confirmed' ? `
                        <span class="btn btn-outline btn-sm" style="background:var(--emerald-100);color:var(--emerald-600);border-color:#a7f3d0;pointer-events:none;font-weight:700;">✓ Onaylandı</span>
                        <button class="btn btn-outline btn-sm" onclick="app.updateReservationStatus(${r.id}, 'completed')">🏁 Tamamla</button>
                        <button class="btn btn-danger btn-sm" onclick="app.updateReservationStatus(${r.id}, 'cancelled', 'Yönetici anlaşmazlık müdahalesi ile %100 iadeli iptal edildi.')">⚖️ Tam İadeli İptal</button>
                      ` : r.status === 'cancelled' ? `
                        <span class="btn btn-outline btn-sm" style="background:var(--rose-100);color:var(--rose-600);border-color:#fecdd3;pointer-events:none;font-weight:700;">✕ İptal Edildi</span>
                        <button class="btn btn-outline btn-sm" onclick="app.updateReservationStatus(${r.id}, 'confirmed')">Tekrar Onayla</button>
                      ` : `
                        <button class="btn btn-outline btn-sm" onclick="app.updateReservationStatus(${r.id}, 'confirmed')">Onayla</button>
                        <button class="btn btn-outline btn-sm" onclick="app.updateReservationStatus(${r.id}, 'completed')">🏁 Tamamla</button>
                        <button class="btn btn-danger btn-sm" onclick="app.updateReservationStatus(${r.id}, 'cancelled', 'Yönetici anlaşmazlık müdahalesi ile %100 iadeli iptal edildi.')">⚖️ Tam İadeli İptal</button>
                      `}
                    </div>
                  </td>
                </tr>
              `}).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- 4. Yorum ve Şikayet Moderasyonu -->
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
                    <strong>${this.escapeHtml(rv.listingTitle)}</strong><br/>
                    <span style="font-size:0.75rem;color:var(--slate-500);">${this.escapeHtml(rv.guestName)}</span>
                  </td>
                  <td>★ ${rv.overallRating} (${rv.cleanlinessRating}/${rv.locationRating}/${rv.communicationRating})</td>
                  <td>
                    <div>${this.escapeHtml(rv.comment)}</div>
                    ${rv.reportReason ? `<div style="font-size:0.75rem;color:var(--rose-600);font-weight:700;margin-top:4px;">🚩 Rapor: ${this.escapeHtml(rv.reportReason)}</div>` : ''}
                  </td>
                  <td><span class="status-pill ${rv.status}">${rv.status === 'flagged' ? '🚩 Şikayet Edildi' : '✓ Onaylı'}</span></td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-success btn-sm" onclick="app.adminModerateReview(${rv.id}, 'approved')">✓ Onayla / Tut</button>
                      <button class="btn btn-danger btn-sm" onclick="app.adminModerateReview(${rv.id}, 'removed')">🗑️ Yorumu Kaldır</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  async adminUpdateUser(userId, payload) {
    try {
      const res = await this.api(`/api/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      this.toast(res.message, 'success');
      await this.loadAdminDashboard();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async adminModerateListing(listingId, status, moderationNote) {
    try {
      const res = await this.api(`/api/admin/listings/${listingId}/moderate`, {
        method: 'PUT',
        body: JSON.stringify({ status, moderationNote })
      });
      this.toast(res.message, 'success');
      await this.refreshAllData();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async adminModerateReview(reviewId, status) {
    try {
      const res = await this.api(`/api/admin/reviews/${reviewId}/moderate`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      this.toast(res.message, 'success');
      await this.refreshAllData();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  openSystemSpecModal() {
    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:760px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
            <h2 style="font-size:1.25rem;font-weight:800;">📋 Otel ve Airbnb Rezervasyon Takip Sistemi — 9 Ana Modül Rehberi</h2>
            <button class="btn btn-outline btn-sm" onclick="app.closeModal()">✕ Kapat</button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:0.83rem;">
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>1. Kullanıcı Yönetimi Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">E-posta/şifre kayıt, scrypt şifreleme, JWT (HS256) oturum, Profil/Fotoğraf/Tercih yönetimi, RBAC (Guest/Host/Admin), Şifre sıfırlama, Hesap dondurma ve silme.</p>
            </div>
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>2. İlan Yönetimi Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">5 adımlı İlan Oluşturma Sihirbazı, çoklu fotoğraf ve vitrin seçimi, dönemsel fiyat çarpanları, takvim gün kapatma, yayından kaldırma/silme.</p>
            </div>
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>3. Arama ve Filtreleme Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">Şehir/ilçe coğrafi arama, giriş-çıkış tarihlerine göre dinamik müsaitlik filtresi, yetişkin/çocuk kapasite filtresi, fiyat slider, ev tipi ve olanak filtreleri.</p>
            </div>
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>4. Rezervasyon Yönetimi Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">Çift rezervasyon (double-booking) önleme motoru, yaşam döngüsü (Beklemede, Onaylandı, İptal Edildi, Tamamlandı), iptal politikası iadesi ve takvim serbest bırakma.</p>
            </div>
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>5. Ödeme Yönetimi Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">Gün × gecelik ücret + temizlik + %12 hizmet bedeli + %10 vergi dinamik hesaplama, 3D kart simülasyonu, e-Arşiv fatura/dekont ve ev sahibi net kazanç dökümü.</p>
            </div>
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>6. Değerlendirme ve Yorum Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">Yalnızca konaklaması tamamlanan misafirler için Temizlik, Konum ve İletişim (1-5) puanlama, detaylı yorum ve ağırlıklı ortalama gösterimi.</p>
            </div>
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>7. Mesajlaşma Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">Misafir ↔ Ev Sahibi doğrudan soru-cevap arayüzü, kronolojik sohbet geçmişi ve sohbet arşivleme.</p>
            </div>
            <div style="padding:12px;border:1px solid var(--slate-200);border-radius:10px;">
              <strong>8. Favoriler & 9. Admin Yönetimi Modülü</strong>
              <p style="color:var(--slate-600);margin-top:4px;">Tek tıkla favori listesi; Admin panelinde kullanıcı ban/rol yönetimi, ilan moderasyonu, anlaşmazlık müdahalesi, spam yorum kaldırma ve ciro grafikleri.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }
});

window.addEventListener('DOMContentLoaded', () => {
  if (window.IS_ADMIN_PORTAL) return;
  app.init();
});

