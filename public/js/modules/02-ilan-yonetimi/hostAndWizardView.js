// MODÜL 2: İLAN YÖNETİMİ MODÜLÜ (Ev Sahibi Paneli, 5 Adımlı İlan Sihirbazı, 81 İl & İlçe Modern Popover, Fotoğraf/Vitrin Sıralama, Takvim)
Object.assign(app, {
  wizardOpenPopover: null, // 'city' | 'district' | null
  wizardCityFilterText: '',
  wizardDistrictFilterText: '',

  openWizardPopover(type, event) {
    if (event) event.stopPropagation();
    this.wizardOpenPopover = type;
    if (type === 'city') this.wizardCityFilterText = '';
    if (type === 'district') this.wizardDistrictFilterText = '';
    this.syncWizardPopoversDom();
  },

  toggleWizardPopover(type, event) {
    if (event) event.stopPropagation();
    if (this.wizardOpenPopover === type) {
      this.wizardOpenPopover = null;
    } else {
      this.wizardOpenPopover = type;
      if (type === 'city') this.wizardCityFilterText = '';
      if (type === 'district') this.wizardDistrictFilterText = '';
    }
    this.syncWizardPopoversDom();
  },

  closeWizardPopovers() {
    if (!this.wizardOpenPopover) return;
    this.wizardOpenPopover = null;
    this.syncWizardPopoversDom();
  },

  syncWizardPopoversDom() {
    const cityMenu = document.getElementById('wizardCityPopoverMenu');
    const distMenu = document.getElementById('wizardDistrictPopoverMenu');
    const cityList = document.getElementById('wizardCityPopoverList');
    const distList = document.getElementById('wizardDistrictPopoverList');

    if (cityMenu) {
      cityMenu.style.display = this.wizardOpenPopover === 'city' ? 'block' : 'none';
      if (this.wizardOpenPopover === 'city' && cityList) {
        cityList.innerHTML = this.renderWizardCityListHtml(this.wizardCityFilterText);
      }
    }
    if (distMenu) {
      distMenu.style.display = this.wizardOpenPopover === 'district' ? 'block' : 'none';
      if (this.wizardOpenPopover === 'district' && distList) {
        distList.innerHTML = this.renderWizardDistrictListHtml(this.wizardDistrictFilterText);
      }
    }
  },

  renderWizardCityListHtml(queryStr = '') {
    const q = trLower(queryStr);
    const w = this.state.wizardData || {};
    const currentCityLower = trLower(w.city);

    const globalList = typeof GLOBAL_WORLD_DESTINATIONS !== 'undefined' ? GLOBAL_WORLD_DESTINATIONS : [];
    const trList = typeof TURKEY_PROVINCES_DISTRICTS !== 'undefined' ? TURKEY_PROVINCES_DISTRICTS : [];

    const combined = [
      ...globalList.map(g => ({ city: g.city, country: g.country, districts: g.districts, plate: '' })),
      ...trList.map(p => ({ city: p.city, country: 'Türkiye', districts: p.districts, plate: p.plate }))
    ];

    const list = combined.filter(p =>
      !q ||
      trLower(p.city).includes(q) ||
      (p.country && trLower(p.country).includes(q)) ||
      (p.plate && p.plate.includes(q)) ||
      p.districts.some(d => trLower(d).includes(q))
    );

    if (list.length === 0) {
      return `
        <div style="padding:14px;text-align:center;color:var(--slate-500);font-size:0.84rem;">
          "${this.escapeHtml(queryStr)}" ile eşleşen şehir veya destinasyon bulunamadı.
        </div>
      `;
    }

    return list.slice(0, 40).map(p => {
      const isAct = currentCityLower === trLower(p.city);
      const previewDistricts = p.districts.slice(0, 5).join(', ') + (p.districts.length > 5 ? '...' : '');
      const countryLabel = p.country && p.country !== 'Türkiye' ? ` (${p.country})` : '';
      return `
        <div class="loc-option-item ${isAct ? 'active' : ''}" onmousedown="app.selectWizardCity('${p.city}')">
          <div style="flex:1;min-width:0;">
            <div class="loc-option-title">${p.city}${countryLabel}</div>
            <div class="loc-option-sub">${previewDistricts}</div>
          </div>
          <span style="font-size:0.68rem;font-weight:800;padding:3px 8px;border-radius:999px;background:var(--slate-100);color:var(--slate-600);white-space:nowrap;margin-left:8px;">
            ${p.country || `${p.districts.length} İlçe`}
          </span>
        </div>
      `;
    }).join('');
  },

  renderWizardDistrictListHtml(queryStr = '') {
    const w = this.state.wizardData || {};
    if (!w.city || !String(w.city).trim()) {
      return `
        <div class="loc-option-item" onmousedown="app.openWizardPopover('city', event)">
          <div style="flex:1;">
            <div class="loc-option-title">Önce Şehir veya Destinasyon Seçiniz</div>
            <div class="loc-option-sub">İlçe ve bölgeleri listelemek için buraya tıklayarak bir şehir seçin</div>
          </div>
        </div>
      `;
    }
    const prov = typeof findProvinceObj === 'function' ? findProvinceObj(w.city) : null;
    const districts = prov ? prov.districts : [];
    const cityLabel = prov ? prov.city : (w.city || 'Seçili Şehir');
    const q = trLower(queryStr);
    const currentDistLower = trLower(w.district);

    const filtered = districts.filter(d => !q || trLower(d).includes(q));

    if (filtered.length === 0) {
      return `
        <div class="loc-option-item" onmousedown="app.selectWizardDistrict('${this.escapeHtml(queryStr || w.district)}')">
          <div style="flex:1;">
            <div class="loc-option-title">"${this.escapeHtml(queryStr || w.district)}" olarak kullan</div>
            <div class="loc-option-sub">${this.escapeHtml(cityLabel)} için özel ilçe/bölge adı</div>
          </div>
        </div>
      `;
    }

    return filtered.map((d) => {
      const isAct = currentDistLower === trLower(d);
      return `
        <div class="loc-option-item ${isAct ? 'active' : ''}" onmousedown="app.selectWizardDistrict('${d}')">
          <div style="flex:1;min-width:0;">
            <div class="loc-option-title">${d}</div>
            <div class="loc-option-sub">${cityLabel} Bölgesi / İlçesi</div>
          </div>
          <span style="font-size:0.68rem;font-weight:800;padding:3px 8px;border-radius:999px;background:${isAct ? 'var(--brand)' : 'var(--slate-100)'};color:${isAct ? '#fff' : 'var(--slate-600)'};margin-left:8px;">
            ${isAct ? '✓ Seçili' : 'Bölge'}
          </span>
        </div>
      `;
    }).join('');
  },

  onWizardCityTyping(inputEl) {
    const val = inputEl.value;
    this.state.wizardData.city = val;
    this.wizardCityFilterText = val;
    this.wizardOpenPopover = 'city';

    // Eğer farklı bir il yazılıyorsa mevcut ilçeyi sıfırla ki kullanıcı kendisi seçsin
    const matched = typeof findProvinceObj === 'function' ? findProvinceObj(val) : null;
    if (matched && trLower(matched.city) === trLower(val)) {
      this.state.wizardData.city = matched.city;
      if (!matched.districts.some(d => trLower(d) === trLower(this.state.wizardData.district))) {
        this.state.wizardData.district = '';
        const distInput = document.getElementById('wizardDistrictInput');
        if (distInput) distInput.value = '';
      }
    } else {
      this.state.wizardData.district = '';
      const distInput = document.getElementById('wizardDistrictInput');
      if (distInput) distInput.value = '';
    }
    this.syncWizardPopoversDom();
    this.updateWizardPreviewDom();
  },

  onWizardDistrictTyping(inputEl) {
    const val = inputEl.value;
    this.state.wizardData.district = val;
    this.wizardDistrictFilterText = val;
    this.wizardOpenPopover = 'district';
    this.syncWizardPopoversDom();
    this.updateWizardPreviewDom();
  },

  selectWizardCity(cityName) {
    const w = this.state.wizardData;
    if (!w) return;
    const prevCity = trLower(w.city);
    w.city = cityName;
    // İl değiştiyse ilçeyi otomatik doldurma, boş bırak ve ilçe seçim menüsünü aç
    if (prevCity !== trLower(cityName)) {
      w.district = '';
    }
    this.wizardOpenPopover = 'district';
    this.wizardCityFilterText = '';
    this.wizardDistrictFilterText = '';
    this.renderAll();
  },

  selectWizardDistrict(districtName) {
    const w = this.state.wizardData;
    if (!w) return;
    w.district = districtName;
    const prov = typeof findProvinceObj === 'function' ? findProvinceObj(w.city) : null;
    if (prov) {
      w.city = prov.city;
    }
    this.wizardOpenPopover = null;
    this.wizardDistrictFilterText = '';
    this.renderAll();
  },

  changeWizardCapacity(field, delta, minVal = 0) {
    const w = this.state.wizardData;
    if (!w) return;
    w[field] = Math.max(minVal, Number(w[field] || 0) + delta);
    this.renderAll();
  },

  renderHostDashboardView() {
    const u = this.state.user;
    if (!u) {
      return `
        <div class="panel-card" style="text-align:center;padding:48px;">
          <h3>🏠 İlan Yönetimi için giriş yapmalısınız</h3>
          <p style="color:var(--slate-500);margin:10px 0 18px;">İlan oluşturmak, fotoğraf galerisi ve fiyat/müsaitlik takvimi yönetmek için giriş yapın ve Hesap Ayarları'ndan Ev Sahibi modunu açın.</p>
          <button class="btn btn-primary" onclick="app.openAuthPortal('login')">🔐 Giriş Yap / Kayıt Ol</button>
        </div>
      `;
    }
    if (u.role !== 'host') {
      return `
        <div class="panel-card" style="text-align:center;padding:48px;">
          <h3>🏠 Bu modül Ev Sahibi moduna açıktır</h3>
          <p style="color:var(--slate-500);margin:10px 0 20px;">Şu an <strong>Misafir</strong> modundasınız. Kendi mülklerinizi eklemek ve yönetmek için tek tıkla <strong>Ev Sahibi</strong> moduna geçebilirsiniz.</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="app.switchUserRole('host')">🏠 Ev Sahipliği Moduna Geç</button>
            <button class="btn btn-outline" onclick="app.navigate('explore')">← Keşfetmeye Dön</button>
          </div>
        </div>
      `;
    }

    const allHostTx = (this.state.payments && this.state.payments.hostTransactions) || [];
    const myHostTx = allHostTx.filter(t => !u.id || t.hostId === u.id);
    const newSalesCount = myHostTx.filter(t => {
      const p = t.payment || {};
      const isPaid = (p.paymentStatus === 'paid' || p.payment_status === 'paid');
      return isPaid && ['confirmed', 'pending'].includes(t.status);
    }).length;

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:12px;">
        <div>
          <h1 style="font-size:1.6rem;font-weight:800;">🏠 Ev Sahibi İlan ve Takvim Yönetim Merkezi</h1>
          <p style="color:var(--slate-500);">Mülklerinizi oluşturun, fotoğraf galerisini ve vitrin görselini düzenleyin, dönemsel fiyat çarpanlarını ve takvim müsaitliğini yönetin.</p>
        </div>
        <button class="btn-create-listing" onclick="app.navigate('wizard', null)">
          <span class="btn-create-plus">+</span>
          <span>İLAN OLUŞTUR</span>
        </button>
      </div>

      ${newSalesCount > 0 ? `
        <div style="background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%); border: 1.5px solid #10b981; border-radius: 14px; padding: 14px 18px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; gap: 14px; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.1); flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <span style="font-size: 1.35rem;">🎉</span>
            <div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span style="background: #059669; color: #fff; font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 12px; text-transform: uppercase;">Yeni Alınan</span>
                <strong style="color: #064e3b; font-size: 1rem;">${newSalesCount} Yeni Alım</strong>
              </div>
              <span style="color: #047857; font-size: 0.88rem;">Mülkünüz için yeni bir kiralama yapıldı ve ödemesi başarıyla tahsil edildi. Kazanç ve fatura dökümünü Ödeme & Faturalar sekmesinden inceleyebilirsiniz.</span>
            </div>
          </div>
          <button class="btn btn-sm" style="background: #10b981; color: #fff; font-weight: 600; white-space: nowrap;" onclick="app.navigate('finance')">
            💳 Ödeme & Faturaları Gör →
          </button>
        </div>
      ` : ''}

      ${(() => {
        const myId = u.id;
        const src = (this.state.allListingsUnfiltered && this.state.allListingsUnfiltered.length > 0)
          ? this.state.allListingsUnfiltered
          : (this.state.listings || []);
        const warnedListings = src.filter(l => Number(l.hostId) === Number(myId) && Number(l.warningCount || 0) > 0);
        if (!warnedListings.length) return '';
        return `
          <div style="background:rgba(225,29,72,0.08);border:1.5px solid rgba(225,29,72,0.35);border-radius:14px;padding:14px 18px;margin-bottom:18px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
            <div style="display:flex;align-items:flex-start;gap:12px;">
              <span style="font-size:1.4rem;">⚠️</span>
              <div>
                <div style="font-weight:800;color:#be123c;font-size:0.96rem;">
                  Otomatik Kalite İhtarı Bildirimi (${warnedListings.length} İlan)
                </div>
                <div style="font-size:0.84rem;color:var(--slate-700);margin-top:3px;">
                  ${warnedListings.map(wl => `<strong>${this.escapeHtml(wl.title)}</strong> (${wl.warningCount}. ihtar${wl.status === 'rejected' ? ' · Yayından Kaldırıldı' : ''})`).join(', ')} — 2,5 yıldız altındaki puan/şikayet detaylarını Mesajlar kutunuzdan inceleyebilirsiniz.
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-danger btn-sm" onclick="app.navigate('messages')">💬 İhtar Mesajlarını Gör</button>
          </div>
        `;
      })()}

      <div id="hostListingsContainer">
        ${this.renderHostListingsTable()}
      </div>
    `;
  },

  renderHostListingsTable() {
    const myId = this.state.user.id;
    const isAdmin = this.state.user.role === 'admin';
    const sourceListings = (this.state.allListingsUnfiltered && this.state.allListingsUnfiltered.length > 0)
      ? this.state.allListingsUnfiltered
      : (this.state.listings || []);
    const myListings = sourceListings
      .filter(l => isAdmin || Number(l.hostId) === Number(myId))
      .slice()
      .sort((a, b) => Number(b.id || 0) - Number(a.id || 0));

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
                    ${l.status === 'rejected' && l.moderationNote ? `
                      <div style="margin-top:6px;padding:7px 10px;border-radius:8px;background:#fff1f2;border:1px solid #fecdd3;color:#be123c;font-size:0.75rem;font-weight:600;line-height:1.35;">
                        ⚠️ <strong>Yayından Çıkartılma / Red Gerekçesi:</strong> ${this.escapeHtml(l.moderationNote)}
                      </div>
                    ` : ''}
                  </td>
                  <td><span class="mini-tag">${this.escapeHtml(l.categoryLabel)}</span></td>
                  <td>
                    ${l.discountPrice && Number(l.discountPrice) < Number(l.basePrice) ? `
                      <span style="text-decoration:line-through;color:var(--slate-400);font-size:0.78rem;">${this.formatPrice(l.basePrice)}</span><br/>
                      <strong style="color:var(--brand);font-size:0.96rem;">${this.formatPrice(l.discountPrice)}</strong>
                      <div style="font-size:0.68rem;color:#b91c1c;font-weight:700;margin-top:2px;">
                        📉 ${this.formatPrice(l.basePrice - l.discountPrice)} düştü ${l.discountNote ? `(${this.escapeHtml(l.discountNote)})` : ''}
                      </div>
                    ` : `
                      <strong>${this.formatPrice(l.basePrice)}</strong>
                    `}
                  </td>
                  <td style="font-size:0.78rem;">
                    ${(l.seasonalMultipliers || []).length} sezon kuralı<br/>
                    ${(l.blockedDates || []).length} kapalı gün, ${(l.bookedDates || []).length} rezerve gün
                  </td>
                  <td>
                    <span class="status-pill ${l.status}">
                      ${l.status === 'active'
                        ? 'Yayında (Aktif)'
                        : l.status === 'pending_approval'
                          ? '⏳ Moderasyon Onayı'
                          : l.status === 'rejected'
                            ? '🚫 Reddedildi (Yayından Çıkartıldı)'
                            : l.status === 'paused'
                              ? 'Pasif (Duraklatıldı)'
                              : l.status}
                    </span>
                    ${l.status === 'pending_approval' ? `
                      <div style="font-size:0.7rem;color:var(--amber-600);font-weight:600;margin-top:4px;">Yönetici onayı bekleniyor</div>
                    ` : ''}
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                      <button class="btn btn-outline btn-sm" onclick="app.navigate('wizard', ${l.id})">✏️ İlanı Düzenle</button>
                      ${(l.status === 'active' || l.status === 'paused') ? `
                        <button class="btn btn-outline btn-sm" onclick="app.toggleListingPause(${l.id}, '${l.status}')">
                          ${l.status === 'active' ? '⏸️ Pasife Al' : '▶️ Yayına Al'}
                        </button>
                      ` : ''}
                      ${l.status === 'rejected' ? `
                        <button class="btn btn-outline btn-sm" onclick="app.resubmitListingForModeration(${l.id})">🔄 Tekrar Onaya Gönder</button>
                      ` : ''}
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

  async resubmitListingForModeration(listingId) {
    try {
      await this.api(`/api/listings/${listingId}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: 'pending_approval',
          moderationNote: 'Ev sahibi tarafından güncellendi, moderasyon onayı bekleniyor.'
        })
      });
      this.toast('İlanınız tekrar moderasyon onayına gönderildi.', 'success');
      await this.loadListings();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  async toggleListingPause(listingId, currentStatus) {
    const nextStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      await this.api(`/api/listings/${listingId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      this.toast(nextStatus === 'active' ? 'İlan tekrar yayına alındı!' : 'İlan geçici olarak pasife alındı.', 'success');
      await this.loadListings();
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
    this.wizardOpenPopover = null;
    const now = new Date();
    this.wizardCalendarViewDate = new Date(now.getFullYear(), now.getMonth(), 1);
    if (listingId) {
      const source = (this.state.allListingsUnfiltered && this.state.allListingsUnfiltered.length > 0)
        ? this.state.allListingsUnfiltered
        : (this.state.listings || []);
      const existing = source.find(l => l.id === listingId) || this.state.selectedListing;
      if (existing) {
        const copy = JSON.parse(JSON.stringify(existing));
        copy.discountPrice = (copy.discountPrice !== undefined && copy.discountPrice !== null) ? copy.discountPrice : '';
        copy.discountNote = copy.discountNote || '';
        const prov = typeof findProvinceObj === 'function' ? findProvinceObj(copy.city) : null;
        if (prov) {
          copy.city = prov.city;
          const distMatch = prov.districts.find(d => trLower(d) === trLower(copy.district));
          if (distMatch) copy.district = distMatch;
        }
        this.state.wizardData = copy;
        return;
      }
    }
    // Yeni ilan oluşturulurken tüm alanlar tamamen boş başlar, kullanıcı kendisi doldurur
    this.state.wizardData = {
      id: null,
      title: '',
      description: '',
      propertyType: '',
      city: '',
      district: '',
      neighborhood: '',
      address: '',
      basePrice: '',
      discountPrice: '',
      discountNote: '',
      cleaningFee: '',
      maxAdults: 0,
      maxChildren: 0,
      bedrooms: 0,
      beds: 0,
      bathrooms: 0,
      cancellationPolicy: '',
      amenities: [],
      photos: [],
      seasonalMultipliers: [],
      blockedDates: [],
      status: 'pending_approval',
      moderationNote: 'Moderasyon onayı bekleniyor.'
    };
  },

  updateWizardPreviewDom() {
    const el = document.getElementById('wizardLivePreviewContainer');
    if (el) {
      el.innerHTML = this.renderWizardLivePreviewHtml();
    }
  },

  renderWizardLivePreviewHtml() {
    const w = this.state.wizardData || {};
    const step = this.state.wizardStep;
    const typeMeta = (w.propertyType && PROPERTY_TYPE_META[w.propertyType])
      ? PROPERTY_TYPE_META[w.propertyType]
      : null;
    const policyLabels = {
      esnek: 'Esnek İptal (%100 İade)',
      orta: 'Orta Esneklik (%75 İade)',
      kati: 'Katı Politika (%50 İade)'
    };
    const coverPhotoObj = (w.photos || []).find(p => p.isCover) || (w.photos || [])[0] || null;
    const hasCityDist = Boolean(w.city && String(w.city).trim() && w.district && String(w.district).trim());
    const hasTitle = Boolean(w.title && String(w.title).trim());
    const hasPrice = Boolean(w.basePrice && Number(w.basePrice) > 0);

    // 5 Adım Kontrol Durumları
    const stepChecks = [
      {
        n: 1,
        name: '1. Temel Bilgiler',
        ok: Boolean(w.propertyType && hasTitle),
        detail: w.propertyType && hasTitle
          ? `${typeMeta ? typeMeta.label : w.propertyType} • Başlık girildi`
          : `Eksik: ${!w.propertyType ? 'Mülk Tipi' : ''}${!w.propertyType && !hasTitle ? ', ' : ''}${!hasTitle ? 'İlan Başlığı' : ''}`
      },
      {
        n: 2,
        name: '2. Adres & Kapasite',
        ok: Boolean(hasCityDist && Number(w.maxAdults) > 0),
        detail: hasCityDist && Number(w.maxAdults) > 0
          ? `${this.escapeHtml(w.district)}, ${this.escapeHtml(w.city)} • ${w.maxAdults} Yetişkin`
          : `Eksik: ${!hasCityDist ? 'İl/İlçe' : ''}${!hasCityDist && Number(w.maxAdults) <= 0 ? ', ' : ''}${Number(w.maxAdults) <= 0 ? 'Misafir Sayısı' : ''}`
      },
      {
        n: 3,
        name: '3. Olanaklar',
        ok: (w.amenities || []).length > 0,
        detail: (w.amenities || []).length > 0
          ? `${w.amenities.length} fiziksel olanak seçildi`
          : 'Henüz olanak seçilmedi'
      },
      {
        n: 4,
        name: '4. Fotoğraf & Vitrin',
        ok: (w.photos || []).length > 0,
        detail: (w.photos || []).length > 0
          ? `${w.photos.length} fotoğraf yüklendi`
          : 'Henüz fotoğraf eklenmedi'
      },
      {
        n: 5,
        name: '5. Fiyat & Takvim',
        ok: hasPrice,
        detail: hasPrice
          ? `${this.formatPrice(Number(w.basePrice))} / gece`
          : 'Eksik: Gecelik Taban Fiyat'
      }
    ];

    return `
      <div class="panel-card" style="padding:18px;border:1.5px solid var(--slate-200);box-shadow:var(--shadow-md);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span style="font-size:0.76rem;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--brand);">
            Canlı İlan Önizlemesi
          </span>
          <span style="font-size:0.72rem;font-weight:700;padding:3px 9px;border-radius:999px;background:var(--slate-100);color:var(--slate-700);">
            Adım ${step} / 5
          </span>
        </div>

        <!-- Önizleme Kartı Görsel Alanı -->
        <div style="position:relative;height:175px;border-radius:14px;overflow:hidden;background:var(--slate-100);margin-bottom:14px;border:1px solid var(--slate-200);">
          ${coverPhotoObj ? `
            <img src="${this.escapeHtml(coverPhotoObj.url)}" style="width:100%;height:100%;object-fit:cover;" />
          ` : `
            <div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--slate-400);padding:16px;text-align:center;">
              <div style="font-size:1.8rem;margin-bottom:4px;">📷</div>
              <div style="font-size:0.8rem;font-weight:700;color:var(--slate-500);">Vitrin Fotoğrafı Eklenmedi</div>
              <div style="font-size:0.72rem;">Adım 4'ten görsel eklediğinizde burada görünür</div>
            </div>
          `}
          <span style="position:absolute;top:10px;left:10px;background:rgba(15,23,42,0.82);color:#fff;padding:4px 10px;border-radius:999px;font-size:0.73rem;font-weight:700;">
            ${typeMeta ? `${typeMeta.icon} ${typeMeta.label}` : 'Kategori Seçilmedi'}
          </span>
          ${w.discountPrice && Number(w.discountPrice) < Number(w.basePrice) ? `
            <span style="position:absolute;bottom:10px;left:10px;background:rgba(185,28,28,0.92);backdrop-filter:blur(6px);color:#fff;padding:4px 9px;border-radius:6px;font-size:0.72rem;font-weight:700;display:inline-flex;align-items:center;gap:3px;box-shadow:0 3px 10px rgba(0,0,0,0.25);z-index:2;">
              📉 ${this.formatPrice(Number(w.basePrice) - Number(w.discountPrice))} düştü
            </span>
          ` : ''}
          ${(w.photos || []).length > 0 ? `
            <span style="position:absolute;bottom:10px;right:10px;background:rgba(15,23,42,0.78);color:#fff;padding:3px 9px;border-radius:999px;font-size:0.7rem;font-weight:700;">
              ${w.photos.length} Fotoğraf
            </span>
          ` : ''}
        </div>

        <!-- Önizleme Konum ve Başlık -->
        <div style="font-size:0.78rem;font-weight:700;color:${hasCityDist ? 'var(--slate-600)' : 'var(--amber-600)'};margin-bottom:4px;">
          📍 ${hasCityDist
            ? `${this.escapeHtml(w.district)}, ${this.escapeHtml(w.city)}${w.neighborhood ? ` (${this.escapeHtml(w.neighborhood)})` : ''}`
            : 'İl ve İlçe henüz seçilmedi'}
        </div>

        <div style="font-size:1.02rem;font-weight:800;color:${hasTitle ? 'var(--slate-900)' : 'var(--slate-400)'};margin-bottom:6px;line-height:1.3;">
          ${hasTitle ? this.escapeHtml(w.title) : 'İlan başlığı girildiğinde burada görünecek...'}
        </div>

        ${w.description && w.description.trim() ? `
          <div style="font-size:0.78rem;color:var(--slate-500);margin-bottom:10px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
            ${this.escapeHtml(w.description)}
          </div>
        ` : ''}

        <!-- Kapasite & Oda Özeti -->
        <div style="font-size:0.76rem;color:var(--slate-700);background:var(--slate-50);padding:8px 10px;border-radius:10px;margin-bottom:10px;font-weight:600;">
          👥 ${w.maxAdults || 0} Yetişkin, ${w.maxChildren || 0} Çocuk • 🛏️ ${w.bedrooms || 0} Oda / ${w.beds || 0} Yatak • 🚿 ${w.bathrooms || 0} Banyo
        </div>

        <!-- Seçilen Olanaklar Özeti -->
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px;">
          ${(w.amenities || []).length > 0 ? (w.amenities || []).slice(0, 6).map(aKey => {
            const m = AMENITY_META[aKey] || { icon: '✓', label: aKey };
            return `<span class="mini-tag" style="font-size:0.7rem;">${m.icon} ${m.label}</span>`;
          }).join('') + ((w.amenities || []).length > 6 ? `<span class="mini-tag" style="font-size:0.7rem;">+${w.amenities.length - 6}</span>` : '') : `
            <span style="font-size:0.74rem;color:var(--slate-400);">Henüz fiziksel olanak seçilmedi</span>
          `}
        </div>

        <!-- Fiyat ve İptal Politikası Alt Satırı -->
        <div style="display:flex;justify-content:space-between;align-items:baseline;padding-top:10px;border-top:1px solid var(--slate-200);margin-bottom:14px;">
          <div>
            ${w.discountPrice && Number(w.discountPrice) < Number(w.basePrice) ? (() => {
              const previewDisc = app.getListingDiscountInfo ? app.getListingDiscountInfo({
                basePrice: w.basePrice,
                discountPrice: w.discountPrice,
                discountNote: w.discountNote
              }) : { basePrice: Number(w.basePrice), discountPrice: Number(w.discountPrice), displayNote: w.discountNote };
              return `
                <div style="display:flex;align-items:center;gap:6px;">
                  <span style="text-decoration:line-through;color:var(--slate-400);font-size:0.86rem;">${this.formatPrice(previewDisc.basePrice)}</span>
                  <strong style="font-size:1.15rem;color:var(--brand);">${this.formatPrice(previewDisc.discountPrice)}</strong>
                  <span style="font-size:0.75rem;color:var(--slate-500);">/ gece</span>
                </div>
                ${previewDisc.displayNote ? `
                  <div style="font-size:0.72rem;color:var(--slate-600);font-weight:600;margin-top:3px;">
                    (${this.escapeHtml(previewDisc.displayNote)})
                  </div>
                ` : ''}
              `;
            })() : `
              <strong style="font-size:1.12rem;color:${hasPrice ? 'var(--slate-900)' : 'var(--slate-400)'};">
                ${hasPrice ? this.formatPrice(Number(w.basePrice)) : '₺0'}
              </strong>
              <span style="font-size:0.75rem;color:var(--slate-500);"> / gece</span>
            `}
            ${w.cleaningFee ? `<div style="font-size:0.7rem;color:var(--slate-500);">+ ${this.formatPrice(Number(w.cleaningFee))} temizlik</div>` : ''}
          </div>
          <span style="font-size:0.72rem;font-weight:700;color:var(--slate-600);">
            ${w.cancellationPolicy ? policyLabels[w.cancellationPolicy] : 'Politika Seçilmedi'}
          </span>
        </div>

        <!-- Adım Adım Kontrol & Eksik/Hata Takip Listesi (Tıklanabilir) -->
        <div style="border-top:1px solid var(--slate-200);padding-top:12px;">
          <div style="font-size:0.74rem;font-weight:800;color:var(--slate-700);text-transform:uppercase;margin-bottom:8px;">
            Adım Kontrolü (Tıklayıp Gidebilirsiniz)
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${stepChecks.map(sc => `
              <div onclick="app.wizardOpenPopover=null; app.state.wizardStep=${sc.n}; app.renderAll()"
                   style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:10px;cursor:pointer;border:1px solid ${step === sc.n ? 'var(--brand)' : 'var(--slate-200)'};background:${step === sc.n ? 'var(--brand-soft)' : '#fff'};">
                <div style="min-width:0;">
                  <div style="font-size:0.78rem;font-weight:800;color:var(--slate-900);">${sc.name}</div>
                  <div style="font-size:0.7rem;color:${sc.ok ? 'var(--emerald-600)' : 'var(--amber-600)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${sc.detail}
                  </div>
                </div>
                <span style="font-size:0.72rem;font-weight:800;padding:2px 7px;border-radius:999px;background:${sc.ok ? 'var(--emerald-100)' : 'var(--amber-100)'};color:${sc.ok ? 'var(--emerald-600)' : 'var(--amber-600)'};flex-shrink:0;">
                  ${sc.ok ? 'Tamam' : 'Eksik'}
                </span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderListingWizardView() {
    const w = this.state.wizardData;
    if (!w) return '';
    const step = this.state.wizardStep;
    const matchedProvince = typeof findProvinceObj === 'function' ? findProvinceObj(w.city) : null;
    const districtCount = matchedProvince ? matchedProvince.districts.length : 0;

    const steps = [
      { n: 1, title: '1. Mülk Tipi & Temel Bilgiler' },
      { n: 2, title: '2. Adres & Kapasite' },
      { n: 3, title: '3. Olanaklar (Wi-Fi, Havuz...)' },
      { n: 4, title: '4. Fotoğraf & Vitrin Yönetimi' },
      { n: 5, title: '5. Fiyat, Sezon Çarpanı & Takvim' }
    ];

    const propertyTypeOptions = [
      { key: 'villa', icon: '🏡', label: 'Müstakil Villa' },
      { key: 'daire', icon: '🏢', label: 'Rezidans & Daire' },
      { key: 'otel_odasi', icon: '🏨', label: 'Butik Otel Odası' },
      { key: 'bungalov', icon: '🌲', label: 'Doğa & Bungalov' },
      { key: 'paylasimli_oda', icon: '🛏️', label: 'Paylaşımlı Oda' }
    ];

    const policyOptions = [
      { key: 'esnek', icon: '🟢', label: 'Esnek İptal (%100 Tam İade)' },
      { key: 'orta', icon: '🟡', label: 'Orta Esneklik (%75 İade)' },
      { key: 'kati', icon: '🔴', label: 'Katı Politika (%50 İade)' }
    ];

    const standardDiscountOptions = [
      'Kısa Süreli İndirim', 'Kasım İndirimi', 'Hafta Sonu İndirimi',
      'Erken Rezervasyon Fırsatı', 'Sezon Sonu İndirimi', 'Son Dakika Fırsatı',
      'Kış İndirimi', 'Bahar İndirimi', 'Yaz İndirimi', 'Özel Kampanya'
    ];
    const isCustomDiscountNote = Boolean(w.discountNote && !standardDiscountOptions.includes(w.discountNote));

    return `
      <div onclick="app.closeWizardPopovers()">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
          <div>
            <h1 style="font-size:1.55rem;font-weight:800;letter-spacing:0.02em;">
              ${w.id ? 'İLAN DÜZENLE' : 'İLAN OLUŞTUR'}
            </h1>
            <p style="color:var(--slate-500);">Bilgileri girdikçe sağ taraftaki önizleme kartından ilanınızın son halini ve eksik adımları canlı kontrol edebilirsiniz.</p>
          </div>
          <button class="btn btn-outline" onclick="app.navigate('host')">← Ev Sahibi Paneline Dön</button>
        </div>

        <div class="wizard-steps">
          ${steps.map(s => `
            <div class="wizard-step-tab ${step === s.n ? 'active' : ''}" onclick="app.wizardOpenPopover=null; app.state.wizardStep=${s.n}; app.renderAll()">
              <span>${s.title}</span>
            </div>
          `).join('')}
        </div>

        <div style="display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:22px;align-items:start;">
          <!-- SOL SÜTUN: ADIM FORMLARI -->
          <div class="panel-card" style="overflow:visible;">
          ${step === 1 ? `
            <h3 style="margin-bottom:14px;">Adım 1: Mülk Kategorisi, Başlık ve Açıklama</h3>
            <div class="form-group">
              <label>Mülk Tipi (Konut / Otel Kategorisi)</label>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
                ${propertyTypeOptions.map(opt => {
                  const isSel = w.propertyType === opt.key;
                  return `
                    <div onclick="app.state.wizardData.propertyType='${opt.key}'; app.renderAll()"
                         style="padding:12px 14px;border-radius:12px;border:2px solid ${isSel ? 'var(--brand)' : 'var(--slate-200)'};background:${isSel ? 'var(--brand-soft)' : '#fff'};cursor:pointer;display:flex;align-items:center;gap:8px;font-weight:700;font-size:0.86rem;transition:all 0.15s;">
                      <span style="font-size:1.2rem;">${opt.icon}</span>
                      <span>${opt.label}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="form-group">
              <label>İptal ve İade Politikası</label>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
                ${policyOptions.map(pol => {
                  const isSel = w.cancellationPolicy === pol.key;
                  return `
                    <div onclick="app.state.wizardData.cancellationPolicy='${pol.key}'; app.renderAll()"
                         style="padding:11px 14px;border-radius:12px;border:2px solid ${isSel ? 'var(--slate-900)' : 'var(--slate-200)'};background:${isSel ? 'var(--slate-100)' : '#fff'};cursor:pointer;display:flex;align-items:center;gap:8px;font-weight:700;font-size:0.84rem;">
                      <span>${pol.icon}</span>
                      <span>${pol.label}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="form-group">
              <label>İlan Başlığı</label>
              <input type="text" class="form-control" placeholder="Örn: Kalkan Deniz Manzaralı Özel Havuzlu Taş Villa" value="${this.escapeHtml(w.title)}" oninput="app.state.wizardData.title = this.value; app.updateWizardPreviewDom()" />
            </div>
            <div class="form-group">
              <label>Detaylı Mülk Açıklaması</label>
              <textarea rows="4" class="form-control" placeholder="Mülkün mimarisi, manzarası, ulaşım imkanları ve konuklara sunduğu deneyimi anlatın..." oninput="app.state.wizardData.description = this.value; app.updateWizardPreviewDom()">${this.escapeHtml(w.description)}</textarea>
            </div>
          ` : ''}

          ${step === 2 ? `
            <h3 style="margin-bottom:14px;">Adım 2: Konum (81 İl & İlçe Seçimi), Adres ve Misafir/Oda Kapasitesi</h3>
            <div class="form-grid" style="grid-template-columns:1fr 1fr 1fr;gap:16px;">
              <!-- 1. TÜRKİYE 81 İL MODERN AÇILIR SEÇİCİ -->
              <div class="form-group" style="position:relative;" onclick="event.stopPropagation()">
                <label style="display:flex;justify-content:space-between;align-items:center;">
                  <span>Şehir (İl)</span>
                  <span style="font-size:0.72rem;color:var(--brand);font-weight:700;">
                    ${matchedProvince ? `Plaka: ${matchedProvince.plate} • 81 İl` : '81 İl Listesi'}
                  </span>
                </label>
                <div style="position:relative;display:flex;align-items:center;">
                  <input
                    type="text"
                    id="wizardCityInput"
                    class="form-control"
                    autocomplete="off"
                    placeholder="İl seçin veya yazın (Örn: Malatya, Antalya...)"
                    value="${this.escapeHtml(matchedProvince ? matchedProvince.city : w.city)}"
                    onfocus="app.openWizardPopover('city', event)"
                    oninput="app.onWizardCityTyping(this)"
                    style="padding-right:36px;font-weight:700;cursor:pointer;"
                  />
                  <span class="custom-popover-chevron" onclick="app.toggleWizardPopover('city', event)"
                        style="position:absolute;right:12px;cursor:pointer;">▾</span>
                </div>

                <!-- 81 İl Popover Menüsü -->
                <div id="wizardCityPopoverMenu" class="custom-popover-menu" style="display:${this.wizardOpenPopover === 'city' ? 'block' : 'none'};width:100%;min-width:320px;z-index:120;">
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px 8px;border-bottom:1px solid var(--slate-100);margin-bottom:6px;">
                    <span style="font-size:0.74rem;font-weight:800;color:var(--slate-500);text-transform:uppercase;">🇹🇷 Türkiye'nin 81 İli</span>
                    <span style="font-size:0.72rem;color:var(--brand);font-weight:700;">81 İl Mevcut</span>
                  </div>
                  <div id="wizardCityPopoverList" class="loc-popover-list">
                    ${this.renderWizardCityListHtml(this.wizardCityFilterText)}
                  </div>
                </div>
              </div>

              <!-- 2. SEÇİLEN İLİN TÜM İLÇELERİ MODERN AÇILIR SEÇİCİ -->
              <div class="form-group" style="position:relative;" onclick="event.stopPropagation()">
                <label style="display:flex;justify-content:space-between;align-items:center;">
                  <span>İlçe</span>
                  <span style="font-size:0.72rem;color:var(--emerald-600);font-weight:700;">
                    ${matchedProvince ? `${matchedProvince.city} (${districtCount} İlçe)` : 'İlçe Listesi'}
                  </span>
                </label>
                <div style="position:relative;display:flex;align-items:center;">
                  <input
                    type="text"
                    id="wizardDistrictInput"
                    class="form-control"
                    autocomplete="off"
                    placeholder="İlçe seçin veya yazın..."
                    value="${this.escapeHtml(w.district)}"
                    onfocus="app.openWizardPopover('district', event)"
                    oninput="app.onWizardDistrictTyping(this)"
                    style="padding-right:36px;font-weight:700;cursor:pointer;"
                  />
                  <span class="custom-popover-chevron" onclick="app.toggleWizardPopover('district', event)"
                        style="position:absolute;right:12px;cursor:pointer;">▾</span>
                </div>

                <!-- İlçeler Popover Menüsü -->
                <div id="wizardDistrictPopoverMenu" class="custom-popover-menu" style="display:${this.wizardOpenPopover === 'district' ? 'block' : 'none'};width:100%;min-width:300px;z-index:120;">
                  <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px 8px;border-bottom:1px solid var(--slate-100);margin-bottom:6px;">
                    <span style="font-size:0.74rem;font-weight:800;color:var(--slate-500);text-transform:uppercase;">
                      📍 ${this.escapeHtml(matchedProvince ? matchedProvince.city : (w.city || 'İl'))} İlçeleri
                    </span>
                    <span style="font-size:0.72rem;color:var(--emerald-600);font-weight:700;">${districtCount} Resmi İlçe</span>
                  </div>
                  <div id="wizardDistrictPopoverList" class="loc-popover-list">
                    ${this.renderWizardDistrictListHtml(this.wizardDistrictFilterText)}
                  </div>
                </div>
              </div>

              <!-- 3. MAHALLE / BÖLGE -->
              <div class="form-group">
                <label>Mahalle / Bölge / Belde</label>
                <input type="text" class="form-control" placeholder="Örn: Orduzu, Kalkan, Yalıkavak..." value="${this.escapeHtml(w.neighborhood || '')}" oninput="app.state.wizardData.neighborhood = this.value; app.updateWizardPreviewDom()" />
              </div>
            </div>

            <div class="form-group">
              <label>Açık Adres</label>
              <input type="text" class="form-control" placeholder="Mahalle, cadde, sokak ve kapı numarası..." value="${this.escapeHtml(w.address)}" oninput="app.state.wizardData.address = this.value; app.updateWizardPreviewDom()" />
            </div>

            <!-- MODERN MİSAFİR VE ODA KAPASİTESİ STEPPER KARTLARI -->
            <div style="margin-top:8px;">
              <label style="display:block;font-size:0.8rem;font-weight:800;color:var(--slate-700);margin-bottom:10px;">
                👥 Misafir ve Oda Kapasitesi Yapılandırması
              </label>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:12px;">
                <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;">
                  <div>
                    <div style="font-size:0.84rem;font-weight:800;color:var(--slate-900);">Maks. Yetişkin</div>
                    <div style="font-size:0.72rem;color:var(--slate-500);">13+ yaş konuk</div>
                  </div>
                  <div class="stepper-controls">
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" ${w.maxAdults <= 0 ? 'disabled' : ''} onclick="app.changeWizardCapacity('maxAdults', -1, 0)">−</button>
                    <span class="stepper-value">${w.maxAdults}</span>
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" onclick="app.changeWizardCapacity('maxAdults', 1, 0)">+</button>
                  </div>
                </div>

                <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;">
                  <div>
                    <div style="font-size:0.84rem;font-weight:800;color:var(--slate-900);">Maks. Çocuk</div>
                    <div style="font-size:0.72rem;color:var(--slate-500);">2–12 yaş çocuk</div>
                  </div>
                  <div class="stepper-controls">
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" ${w.maxChildren <= 0 ? 'disabled' : ''} onclick="app.changeWizardCapacity('maxChildren', -1, 0)">−</button>
                    <span class="stepper-value">${w.maxChildren}</span>
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" onclick="app.changeWizardCapacity('maxChildren', 1, 0)">+</button>
                  </div>
                </div>

                <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;">
                  <div>
                    <div style="font-size:0.84rem;font-weight:800;color:var(--slate-900);">Yatak Odası</div>
                    <div style="font-size:0.72rem;color:var(--slate-500);">Oda sayısı</div>
                  </div>
                  <div class="stepper-controls">
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" ${w.bedrooms <= 0 ? 'disabled' : ''} onclick="app.changeWizardCapacity('bedrooms', -1, 0)">−</button>
                    <span class="stepper-value">${w.bedrooms}</span>
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" onclick="app.changeWizardCapacity('bedrooms', 1, 0)">+</button>
                  </div>
                </div>

                <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;">
                  <div>
                    <div style="font-size:0.84rem;font-weight:800;color:var(--slate-900);">Yatak Sayısı</div>
                    <div style="font-size:0.72rem;color:var(--slate-500);">Toplam yatak</div>
                  </div>
                  <div class="stepper-controls">
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" ${w.beds <= 0 ? 'disabled' : ''} onclick="app.changeWizardCapacity('beds', -1, 0)">−</button>
                    <span class="stepper-value">${w.beds}</span>
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" onclick="app.changeWizardCapacity('beds', 1, 0)">+</button>
                  </div>
                </div>

                <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;">
                  <div>
                    <div style="font-size:0.84rem;font-weight:800;color:var(--slate-900);">Banyo Sayısı</div>
                    <div style="font-size:0.72rem;color:var(--slate-500);">Duş / WC</div>
                  </div>
                  <div class="stepper-controls">
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" ${w.bathrooms <= 0 ? 'disabled' : ''} onclick="app.changeWizardCapacity('bathrooms', -1, 0)">−</button>
                    <span class="stepper-value">${w.bathrooms}</span>
                    <button type="button" class="stepper-btn" style="width:30px;height:30px;" onclick="app.changeWizardCapacity('bathrooms', 1, 0)">+</button>
                  </div>
                </div>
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

          ${step === 4 ? (() => {
            const MAX_LOCAL_PHOTOS = 10;
            const localPhotoCount = (w.photos || []).filter(p => p && (p.source === 'local' || String(p.url || '').startsWith('data:image/'))).length;
            const localLimitReached = localPhotoCount >= MAX_LOCAL_PHOTOS;
            return `
            <h3 style="margin-bottom:8px;">Adım 4: Fotoğraf ve Medya Yönetimi (Çoklu Yükleme, Sıralama ve Vitrin Görseli)</h3>
            <p style="font-size:0.84rem;color:var(--slate-500);margin-bottom:16px;">Cihazınızdan en fazla <strong>${MAX_LOCAL_PHOTOS} adet</strong> yerel fotoğraf dosyası seçebilir veya web görseli ekleyebilirsiniz. Galeri sıralamasını taşıyabilir ve vitrin (kapak) fotoğrafını belirleyebilirsiniz.</p>

            <!-- CİHAZDAN FOTOĞRAF YÜKLEME ALANI (MAKSİMUM 10 YEREL FOTOĞRAF) -->
            <div style="background:var(--slate-50);border:2px dashed ${localLimitReached ? 'rgba(225,29,72,0.45)' : 'var(--slate-300)'};border-radius:16px;padding:22px;text-align:center;margin-bottom:18px;">
              <input type="file" id="wizardPhotoFileInput" accept="image/*" multiple ${localLimitReached ? 'disabled' : ''} onchange="app.onWizardPhotosSelected(this)" style="display:none;" />
              <div style="width:52px;height:52px;border-radius:50%;background:${localLimitReached ? 'rgba(225,29,72,0.12)' : 'rgba(255,75,114,0.12)'};color:var(--brand);font-size:1.6rem;display:flex;align-items:center;justify-content:center;margin:0 auto 10px;">
                ${localLimitReached ? '🔒' : '📷'}
              </div>
              <h4 style="font-size:1.02rem;font-weight:700;color:var(--slate-900);margin-bottom:4px;">
                Cihazınızdan Fotoğraf Ekleyin
              </h4>
              <p style="font-size:0.82rem;color:var(--slate-500);margin-bottom:10px;">
                Bilgisayarınız veya telefonunuzdan tekli veya çoklu fotoğraf seçebilirsiniz (JPG, PNG, WEBP • En fazla ${MAX_LOCAL_PHOTOS} adet)
              </p>
              <div style="margin-bottom:14px;">
                <span class="status-pill ${localLimitReached ? 'cancelled' : 'active'}" style="font-size:0.78rem;padding:5px 12px;">
                  ${localLimitReached
                    ? `🔒 Yerel Fotoğraf Sınırı Doldu (${localPhotoCount} / ${MAX_LOCAL_PHOTOS})`
                    : `📁 Yerel Fotoğraf Hakkı: ${localPhotoCount} / ${MAX_LOCAL_PHOTOS} (Kalan: ${MAX_LOCAL_PHOTOS - localPhotoCount})`
                  }
                </span>
              </div>
              <button type="button"
                      class="btn"
                      ${localLimitReached ? 'disabled' : ''}
                      style="background:${localLimitReached ? 'var(--slate-300)' : 'linear-gradient(135deg, #ff6b8b 0%, #ff4b72 100%)'};color:${localLimitReached ? 'var(--slate-600)' : '#fff'};border-radius:999px;padding:10px 22px;font-weight:700;font-size:0.88rem;box-shadow:${localLimitReached ? 'none' : '0 6px 18px -2px rgba(255,75,114,0.42)'};display:inline-flex;align-items:center;gap:8px;cursor:${localLimitReached ? 'not-allowed' : 'pointer'};"
                      onclick="${localLimitReached ? "app.toast('Cihazınızdan en fazla 10 adet fotoğraf yükleyebilirsiniz.', 'error')" : "document.getElementById('wizardPhotoFileInput').click()"}">
                <span>${localLimitReached ? '🔒 Maksimum 10 Fotoğraf Sınırına Ulaşıldı' : '📷 Cihazımdan Fotoğraf Seç / Yükle'}</span>
              </button>
            </div>

            <!-- ALTERNATİF: URL İLE FOTOĞRAF EKLEME ALANI -->
            <div style="background:#fff;border:1px solid var(--slate-200);border-radius:14px;padding:12px 14px;margin-bottom:18px;">
              <div style="font-size:0.78rem;font-weight:700;color:var(--slate-600);margin-bottom:8px;">
                🔗 Veya Web Görsel Linki (URL) Ekleyin:
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <input type="text" id="newPhotoUrl" class="form-control" style="flex:2;min-width:200px;" placeholder="Fotoğraf URL'si (https://images.unsplash.com/...)" />
                <input type="text" id="newPhotoCaption" class="form-control" style="flex:1;min-width:140px;" placeholder="Fotoğraf açıklaması (Örn: Havuz Terası)" />
                <button type="button" class="btn btn-outline" style="font-weight:700;" onclick="app.addWizardPhotoUrl()">+ Galeriye Ekle</button>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;">
              ${(w.photos || []).length === 0 ? `
                <div style="padding:28px;border:2px dashed var(--slate-200);border-radius:14px;text-align:center;color:var(--slate-500);font-size:0.86rem;">
                  📷 Henüz fotoğraf eklenmedi. Yukarıdaki alandan cihazınızdan fotoğraf seçerek (maks. ${MAX_LOCAL_PHOTOS} adet) veya görsel bağlantısı girerek galerinizi oluşturabilirsiniz.
                </div>
              ` : (w.photos || []).map((p, idx) => {
                const isLocalPhoto = p.source === 'local' || String(p.url || '').startsWith('data:image/');
                return `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px;border:1px solid var(--slate-200);border-radius:12px;background:${p.isCover ? 'var(--brand-soft)' : '#fff'};">
                  <div style="display:flex;align-items:center;gap:12px;">
                    <img src="${this.escapeHtml(p.url)}" style="width:92px;height:64px;border-radius:8px;object-fit:cover;" />
                    <div>
                      <div style="font-weight:800;font-size:0.9rem;">
                        #${idx + 1} — ${this.escapeHtml(p.caption || 'Mülk Fotoğrafı')}
                        ${p.isCover ? `<span class="status-pill active" style="margin-left:6px;">★ Vitrin Görseli</span>` : ''}
                        ${isLocalPhoto ? `<span class="status-pill pending" style="margin-left:6px;font-size:0.68rem;">📁 Yerel</span>` : ''}
                      </div>
                      <div style="font-size:0.75rem;color:var(--slate-500);max-width:420px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${isLocalPhoto ? 'Cihazdan yüklenen yerel fotoğraf' : this.escapeHtml(p.url)}</div>
                    </div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    ${!p.isCover ? `<button class="btn btn-outline btn-sm" onclick="app.setWizardCoverPhoto(${idx})">★ Vitrin Yap</button>` : ''}
                    <button class="btn btn-outline btn-sm" onclick="app.moveWizardPhoto(${idx}, -1)" ${idx === 0 ? 'disabled' : ''}>↑ Yukarı</button>
                    <button class="btn btn-outline btn-sm" onclick="app.moveWizardPhoto(${idx}, 1)" ${idx === w.photos.length - 1 ? 'disabled' : ''}>↓ Aşağı</button>
                    <button class="btn btn-danger btn-sm" onclick="app.removeWizardPhoto(${idx})">🗑️</button>
                  </div>
                </div>
              `;
              }).join('')}
            </div>
          `;
          })() : ''}

          ${step === 5 ? `
            <h3 style="margin-bottom:14px;">Adım 5: Fiyat, İndirim ve Müsaitlik Yönetimi (Taban Fiyat, İndirimli Fiyat, Kampanya Notu ve Takvim)</h3>
            <div class="form-grid">
              <div class="form-group">
                <label>Gecelik Taban Fiyat (₺) *</label>
                <input type="number" class="form-control" placeholder="Örn: 4500" value="${w.basePrice === '' ? '' : w.basePrice}" oninput="app.state.wizardData.basePrice = this.value === '' ? '' : Number(this.value); app.updateWizardPreviewDom()" />
              </div>
              <div class="form-group">
                <label style="display:flex;align-items:center;gap:6px;">
                  <span>📉 İndirimli Fiyat (₺)</span>
                  <span style="font-size:0.75rem;font-weight:500;color:var(--brand);">(Opsiyonel kampanya)</span>
                </label>
                <input type="number" class="form-control" placeholder="Örn: 3800 (Boşsa indirim uygulanmaz)" value="${w.discountPrice === '' || w.discountPrice === null || w.discountPrice === undefined ? '' : w.discountPrice}" oninput="app.state.wizardData.discountPrice = this.value === '' ? '' : Number(this.value); app.updateWizardPreviewDom()" />
              </div>
            </div>

            <div class="form-grid" style="margin-top:10px;">
              <div class="form-group">
                <label style="display:flex;align-items:center;gap:6px;">
                  <span>🏷️ İndirim Açıklaması / Kampanya Notu</span>
                  <span style="font-size:0.75rem;font-weight:500;color:var(--slate-500);">(Listeden seçiniz)</span>
                </label>
                <select class="form-control" onchange="app.handleWizardDiscountNoteSelect(this.value)">
                  <option value="" ${!w.discountNote ? 'selected' : ''}>-- İndirim Açıklaması Seçiniz (İsteğe Bağlı) --</option>
                  <option value="Kısa Süreli İndirim" ${w.discountNote === 'Kısa Süreli İndirim' ? 'selected' : ''}>Kısa Süreli İndirim</option>
                  <option value="Kasım İndirimi" ${w.discountNote === 'Kasım İndirimi' ? 'selected' : ''}>Kasım İndirimi</option>
                  <option value="Hafta Sonu İndirimi" ${w.discountNote === 'Hafta Sonu İndirimi' ? 'selected' : ''}>Hafta Sonu İndirimi</option>
                  <option value="Erken Rezervasyon Fırsatı" ${w.discountNote === 'Erken Rezervasyon Fırsatı' ? 'selected' : ''}>Erken Rezervasyon Fırsatı</option>
                  <option value="Sezon Sonu İndirimi" ${w.discountNote === 'Sezon Sonu İndirimi' ? 'selected' : ''}>Sezon Sonu İndirimi</option>
                  <option value="Son Dakika Fırsatı" ${w.discountNote === 'Son Dakika Fırsatı' ? 'selected' : ''}>Son Dakika Fırsatı</option>
                  <option value="Kış İndirimi" ${w.discountNote === 'Kış İndirimi' ? 'selected' : ''}>Kış İndirimi</option>
                  <option value="Bahar İndirimi" ${w.discountNote === 'Bahar İndirimi' ? 'selected' : ''}>Bahar İndirimi</option>
                  <option value="Yaz İndirimi" ${w.discountNote === 'Yaz İndirimi' ? 'selected' : ''}>Yaz İndirimi</option>
                  <option value="Özel Kampanya" ${w.discountNote === 'Özel Kampanya' ? 'selected' : ''}>Özel Kampanya</option>
                  <option value="__custom__" ${isCustomDiscountNote ? 'selected' : ''}>Diğer (Özel Kampanya Metni Gir...)</option>
                </select>
                <div id="wizCustomDiscountNoteWrap" style="margin-top:8px; display:${isCustomDiscountNote ? 'block' : 'none'};">
                  <input type="text" id="wizCustomDiscountNote" class="form-control" placeholder="Özel kampanya başlığınızı yazınız..." value="${isCustomDiscountNote ? this.escapeHtml(w.discountNote) : ''}" oninput="app.state.wizardData.discountNote = this.value; app.updateWizardPreviewDom()" />
                </div>
                <div style="margin-top:6px;font-size:0.75rem;color:var(--emerald-600);display:flex;align-items:center;gap:4px;font-weight:600;">
                  <span>⚡</span>
                  <span>Sistem Otomatik Tespiti: 'Son 7 günün en düşük fiyatı' etiketi sistemimiz tarafından fiyat geçmişi analiz edilerek ilana otomatik eklenir.</span>
                </div>
              </div>
              <div class="form-group">
                <label>Temizlik Bedeli (₺)</label>
                <input type="number" class="form-control" placeholder="Örn: 500" value="${w.cleaningFee === '' ? '' : w.cleaningFee}" oninput="app.state.wizardData.cleaningFee = this.value === '' ? '' : Number(this.value); app.updateWizardPreviewDom()" />
              </div>
            </div>

            <div style="border-top:1px solid var(--slate-200);padding-top:16px;margin-top:10px;">
              <h4 style="margin-bottom:10px;">📈 Dönemsel Fiyat Çarpanları (Sezon / Yılbaşı / Bayram)</h4>
              ${(() => {
                const nowLocal = new Date();
                const minTodayStr = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, '0')}-${String(nowLocal.getDate()).padStart(2, '0')}`;
                return `
                  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                    <input type="text" id="seasonLabel" class="form-control" style="flex:1.4;" placeholder="Dönem Adı (Örn: Yaz Sezonu / Yılbaşı)" />
                    <input type="date" id="seasonStart" class="form-control" style="flex:1;" min="${minTodayStr}" value="" />
                    <input type="date" id="seasonEnd" class="form-control" style="flex:1;" min="${minTodayStr}" value="" />
                    <input type="number" id="seasonMult" step="0.05" class="form-control" style="width:140px;" value="" placeholder="Çarpan (Örn: 1.35)" />
                    <button type="button" class="btn btn-dark btn-sm" onclick="app.addWizardSeasonMultiplier()">+ Dönem Çarpanı Ekle</button>
                  </div>
                `;
              })()}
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
              ${(() => {
                const MONTHS_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
                const MONTHS_SHORT_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
                const now = new Date();
                const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
                let wizDate = this.wizardCalendarViewDate || currentMonthStart;
                if (wizDate.getFullYear() < currentMonthStart.getFullYear() || (wizDate.getFullYear() === currentMonthStart.getFullYear() && wizDate.getMonth() < currentMonthStart.getMonth())) {
                  wizDate = currentMonthStart;
                  this.wizardCalendarViewDate = currentMonthStart;
                }
                const wYear = wizDate.getFullYear();
                const wMonth = wizDate.getMonth();
                const isAtCurrentMonth = (wYear === currentMonthStart.getFullYear() && wMonth === currentMonthStart.getMonth());
                const wDaysTotal = new Date(wYear, wMonth + 1, 0).getDate();
                let wStartDow = new Date(wYear, wMonth, 1).getDay();
                wStartDow = wStartDow === 0 ? 7 : wStartDow;
                const emptyCells = Array.from({ length: wStartDow - 1 }, () => '<div class="cal-day empty" aria-hidden="true"></div>').join('');
                const dayCells = Array.from({ length: wDaysTotal }, (_, i) => {
                  const day = i + 1;
                  const dStr = `${wYear}-${String(wMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const isPast = dStr < todayStr;
                  const isBlocked = !isPast && (w.blockedDates || []).includes(dStr);
                  if (isPast) {
                    return `
                      <div class="cal-day past disabled" onclick="app.toggleWizardBlockedDate('${dStr}')" title="${dStr} (Geçmiş Tarih — Kilitli)">
                        <span class="cal-day-num">${day} ${MONTHS_SHORT_TR[wMonth]}</span>
                        <span class="cal-day-sub">🔒 Geçmiş</span>
                      </div>
                    `;
                  }
                  return `
                    <div class="cal-day ${isBlocked ? 'blocked' : 'available'}" style="cursor:pointer;" onclick="app.toggleWizardBlockedDate('${dStr}')" title="${dStr} (${isBlocked ? 'Kapalı — Açmak için tıklayın' : 'Açık — Kapatmak için tıklayın'})">
                      <span class="cal-day-num">${day} ${MONTHS_SHORT_TR[wMonth]}</span>
                      <span class="cal-day-sub">${isBlocked ? '⛔ Kapalı' : '🟢 Açık'}</span>
                    </div>
                  `;
                }).join('');
                return `
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
                    <h4 style="margin:0;">📅 Takvim Üzerinden Günleri Açık / Kapalı (Bloklu) Konuma Getirme</h4>
                    <div class="availability-cal-nav">
                      <button type="button"
                              class="cal-nav-btn"
                              style="${isAtCurrentMonth ? 'opacity:0.35;cursor:not-allowed;' : ''}"
                              onclick="app.changeWizardCalendarMonth(-1, event)"
                              title="${isAtCurrentMonth ? 'Geçmiş aylar kilitlidir' : 'Önceki Ay'}">‹</button>
                      <span class="availability-cal-month-label">${MONTHS_TR[wMonth]} ${wYear}</span>
                      <button type="button" class="cal-nav-btn" onclick="app.changeWizardCalendarMonth(1, event)" title="Sonraki Ay">›</button>
                    </div>
                  </div>
                  <p style="font-size:0.82rem;color:var(--slate-500);margin-bottom:10px;">Kapalı yapmak veya tekrar açmak istediğiniz günlerin üzerine tıklayın. <strong>Geçmiş aylar ve bugünden önceki günler kilitlidir.</strong></p>
                  <div class="calendar-weekdays-row">
                    ${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(dn => `<div class="cal-day-header">${dn}</div>`).join('')}
                  </div>
                  <div class="calendar-grid">${emptyCells}${dayCells}</div>
                `;
              })()}
            </div>
          ` : ''}

            <div style="display:flex;justify-content:space-between;margin-top:24px;padding-top:16px;border-top:1px solid var(--slate-200);">
              <button class="btn btn-outline" ${step === 1 ? 'disabled' : ''} onclick="app.wizardOpenPopover=null; app.state.wizardStep--; app.renderAll()">← Önceki Adım</button>
              <div style="display:flex;gap:10px;">
                ${step < 5 ? `
                  <button class="btn btn-primary" onclick="app.wizardOpenPopover=null; app.state.wizardStep++; app.renderAll()">Sonraki Adım →</button>
                ` : `
                  <button class="btn btn-primary" onclick="app.saveWizardListing()">✅ ${w.id ? 'Değişiklikleri Kaydet' : 'Onayla ve İlana Ekle'}</button>
                `}
              </div>
            </div>
          </div>

          <!-- SAĞ SÜTUN: CANLI İLAN ÖNİZLEME VE EKSİK/HATA KONTROL KARTI -->
          <aside id="wizardLivePreviewContainer" style="position:sticky;top:92px;">
            ${this.renderWizardLivePreviewHtml()}
          </aside>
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

  async onWizardPhotosSelected(inputEl) {
    const MAX_LOCAL_PHOTOS = 10;
    const files = Array.from((inputEl && inputEl.files) || []);
    if (!files.length) return;

    if (!this.state.wizardData) this.state.wizardData = {};
    if (!this.state.wizardData.photos) this.state.wizardData.photos = [];
    const photos = this.state.wizardData.photos;

    const currentLocalCount = photos.filter(p => p && (p.source === 'local' || String(p.url || '').startsWith('data:image/'))).length;
    const remainingSlots = MAX_LOCAL_PHOTOS - currentLocalCount;
    if (remainingSlots <= 0) {
      inputEl.value = '';
      this.toast(`Cihazınızdan en fazla ${MAX_LOCAL_PHOTOS} adet yerel fotoğraf yükleyebilirsiniz.`, 'error');
      return;
    }

    const filesToProcess = files.slice(0, remainingSlots);
    const skippedCount = files.length - filesToProcess.length;

    const processFile = (file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const maxDim = 1280;
            let w = img.width, h = img.height;
            if (w > h && w > maxDim) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else if (h > maxDim) {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            const compressedUrl = canvas.toDataURL('image/jpeg', 0.85);

            const rawName = file.name ? file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ') : '';
            const caption = rawName ? (rawName.charAt(0).toUpperCase() + rawName.slice(1)) : `Fotoğraf ${photos.length + 1}`;

            resolve({
              id: `p_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
              url: compressedUrl,
              caption,
              source: 'local',
              isCover: photos.length === 0
            });
          };
          img.onerror = () => resolve(null);
          img.src = e.target.result;
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    };

    let addedCount = 0;
    for (const file of filesToProcess) {
      const photoObj = await processFile(file);
      if (photoObj) {
        photos.push(photoObj);
        addedCount++;
      }
    }

    inputEl.value = '';
    this.updateWizardPreviewDom();
    this.renderAll();
    if (skippedCount > 0) {
      this.toast(`Maksimum ${MAX_LOCAL_PHOTOS} yerel fotoğraf sınırı nedeniyle ilk ${addedCount} fotoğraf eklendi (${skippedCount} fotoğraf sınır dışı bırakıldı).`, 'error');
    } else if (addedCount > 0) {
      this.toast(`${addedCount} adet fotoğraf cihazınızdan galeriye başarıyla eklendi! (${currentLocalCount + addedCount}/${MAX_LOCAL_PHOTOS})`, 'success');
    }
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
    if (urlEl) urlEl.value = '';
    if (capEl) capEl.value = '';
    this.updateWizardPreviewDom();
    this.renderAll();
  },

  setWizardCoverPhoto(index) {
    this.state.wizardData.photos.forEach((p, idx) => {
      p.isCover = idx === index;
    });
    this.updateWizardPreviewDom();
    this.renderAll();
  },

  moveWizardPhoto(index, dir) {
    const photos = this.state.wizardData.photos;
    const target = index + dir;
    if (target < 0 || target >= photos.length) return;
    const temp = photos[index];
    photos[index] = photos[target];
    photos[target] = temp;
    this.updateWizardPreviewDom();
    this.renderAll();
  },

  removeWizardPhoto(index) {
    this.state.wizardData.photos.splice(index, 1);
    if (this.state.wizardData.photos.length > 0 && !this.state.wizardData.photos.some(p => p.isCover)) {
      this.state.wizardData.photos[0].isCover = true;
    }
    this.updateWizardPreviewDom();
    this.renderAll();
  },

  handleWizardDiscountNoteSelect(val) {
    const wrap = document.getElementById('wizCustomDiscountNoteWrap');
    if (val === '__custom__') {
      if (wrap) wrap.style.display = 'block';
      const inp = document.getElementById('wizCustomDiscountNote');
      this.state.wizardData.discountNote = (inp && inp.value) ? inp.value.trim() : '';
    } else {
      if (wrap) wrap.style.display = 'none';
      this.state.wizardData.discountNote = val;
    }
    this.updateWizardPreviewDom();
  },

  addWizardSeasonMultiplier() {
    const label = document.getElementById('seasonLabel').value.trim() || 'Özel Sezon';
    const startDate = document.getElementById('seasonStart').value;
    const endDate = document.getElementById('seasonEnd').value;
    const multiplier = Number(document.getElementById('seasonMult').value) || 1.25;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (!startDate || !endDate) {
      this.toast('Lütfen sezon çarpanı için başlangıç ve bitiş tarihi seçiniz.', 'error');
      return;
    }
    if (startDate < todayStr || endDate < todayStr) {
      this.toast('Geçmiş tarihlere sezon çarpanı eklenemez.', 'error');
      return;
    }
    if (endDate < startDate) {
      this.toast('Bitiş tarihi başlangıç tarihinden önce olamaz.', 'error');
      return;
    }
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

  changeWizardCalendarMonth(delta, event) {
    if (event) event.stopPropagation();
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const cur = this.wizardCalendarViewDate || currentMonthStart;
    const target = new Date(cur.getFullYear(), cur.getMonth() + delta, 1);
    if (target.getFullYear() < currentMonthStart.getFullYear() || (target.getFullYear() === currentMonthStart.getFullYear() && target.getMonth() < currentMonthStart.getMonth())) {
      this.wizardCalendarViewDate = currentMonthStart;
      this.toast('Geçmiş aylar kilitlidir; yalnızca güncel ay ve ileri tarihler düzenlenebilir.', 'error');
      return;
    }
    this.wizardCalendarViewDate = target;
    this.renderAll();
  },

  toggleWizardBlockedDate(dateStr) {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    if (dateStr < todayStr) {
      this.toast('Geçmiş tarihler kilitlidir, seçim yapılamaz.', 'error');
      return;
    }
    const arr = this.state.wizardData.blockedDates || [];
    const idx = arr.indexOf(dateStr);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(dateStr);
    this.renderAll();
  },

  async saveWizardListing() {
    const w = this.state.wizardData;
    if (!w.propertyType) {
      this.toast('Lütfen Adım 1\'den mülk tipini seçiniz.', 'error');
      this.state.wizardStep = 1;
      this.renderAll();
      return;
    }
    if (!w.title || !w.title.trim()) {
      this.toast('Lütfen Adım 1\'den ilan başlığını giriniz.', 'error');
      this.state.wizardStep = 1;
      this.renderAll();
      return;
    }
    if (!w.city || !w.city.trim() || !w.district || !w.district.trim()) {
      this.toast('Lütfen Adım 2\'den Şehir (İl) ve İlçe seçiminizi yapınız.', 'error');
      this.state.wizardStep = 2;
      this.renderAll();
      return;
    }
    if (!w.basePrice || Number(w.basePrice) <= 0) {
      this.toast('Lütfen Adım 5\'ten gecelik taban fiyatı giriniz.', 'error');
      this.state.wizardStep = 5;
      this.renderAll();
      return;
    }

    const localPhotosCount = (w.photos || []).filter(p => p && (p.source === 'local' || String(p.url || '').startsWith('data:image/'))).length;
    if (localPhotosCount > 10) {
      this.toast('Cihazınızdan en fazla 10 adet yerel fotoğraf yükleyebilirsiniz. Lütfen fazla fotoğrafları kaldırın.', 'error');
      this.state.wizardStep = 4;
      this.renderAll();
      return;
    }

    // Varsayılan tamamlamalar (opsiyonel bırakılan alanlar için)
    if (!w.cancellationPolicy) w.cancellationPolicy = 'esnek';
    w.basePrice = Number(w.basePrice);
    if (w.discountPrice !== '' && w.discountPrice !== null && !isNaN(Number(w.discountPrice)) && Number(w.discountPrice) > 0) {
      w.discountPrice = Number(w.discountPrice);
    } else {
      w.discountPrice = null;
    }
    w.discountNote = (w.discountNote || '').trim();
    w.cleaningFee = Number(w.cleaningFee || 0);
    w.maxAdults = Math.max(1, Number(w.maxAdults || 2));
    w.maxChildren = Math.max(0, Number(w.maxChildren || 0));
    w.bedrooms = Math.max(1, Number(w.bedrooms || 1));
    w.beds = Math.max(1, Number(w.beds || 1));
    w.bathrooms = Math.max(1, Number(w.bathrooms || 1));
    if (!w.photos || w.photos.length === 0) {
      w.photos = [
        { id: `p_${Date.now()}`, url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', caption: w.title, isCover: true }
      ];
    }

    // İl ve ilçe isimlerini 81 il veri setine göre standartlaştır (Örn: "malatya" -> "Malatya", "battalgazi" -> "Battalgazi")
    const prov = typeof findProvinceObj === 'function' ? findProvinceObj(w.city) : null;
    if (prov) {
      w.city = prov.city;
      const matchedDist = prov.districts.find(d => trLower(d) === trLower(w.district));
      if (matchedDist) {
        w.district = matchedDist;
      }
    }

    try {
      if (!w.id && this.state.user && this.state.user.id) {
        w.hostId = this.state.user.id;
      }
      if (w.id) {
        if (w.status === 'rejected') {
          w.status = 'pending_approval';
          w.moderationNote = 'Ev sahibi tarafından düzenlendi, moderasyon onayı bekleniyor.';
        }
        const res = await this.api(`/api/listings/${w.id}`, {
          method: 'PUT',
          body: JSON.stringify(w)
        });
        this.toast(res.message, 'success');
      } else {
        w.status = 'pending_approval';
        w.requireModeration = true;
        w.moderationNote = 'Moderasyon onayı bekleniyor.';
        const res = await this.api('/api/listings', {
          method: 'POST',
          body: JSON.stringify(w)
        });
        this.toast(res.message || 'İlanınız moderasyon onayına gönderildi.', 'success');
      }
      await this.refreshAllData();
      this.navigate('host', null, true);
    } catch (err) {
      this.toast(err.message, 'error');
    }
  }
});
