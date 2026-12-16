// MODÜL 4: REZERVASYON YÖNETİMİ MODÜLÜ (İlan Detay & Çift Rezervasyon Kontrolü, Durum Yönetimi, İptal/İade ve Seyahat Geçmişi)
Object.assign(app, {
  getTodayDateStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  getCurrentMonthStart() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  },

  parseDateToMonthStart(dateStr) {
    if (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      const parts = dateStr.split('-').map(Number);
      return new Date(parts[0], parts[1] - 1, 1);
    }
    return this.getCurrentMonthStart();
  },

  changeAvailabilityCalendarMonth(delta, event) {
    if (event) event.stopPropagation();
    const d = this.state.bookingDraft || {};
    const cur = this.availabilityCalViewDate || (d.checkIn ? this.parseDateToMonthStart(d.checkIn) : this.getCurrentMonthStart());
    this.availabilityCalViewDate = new Date(cur.getFullYear(), cur.getMonth() + delta, 1);
    this.renderAll();
  },

  findDefaultAvailableRange(listing) {
    const todayStr = this.getTodayDateStr();
    const booked = (listing && listing.bookedDates) || [];
    const blocked = (listing && listing.blockedDates) || [];
    const baseDate = new Date(`${todayStr}T00:00:00Z`);

    for (let offset = 1; offset <= 90; offset++) {
      const start = new Date(baseDate);
      start.setUTCDate(start.getUTCDate() + offset);
      let ok = true;
      for (let n = 0; n < 3; n++) {
        const cur = new Date(start);
        cur.setUTCDate(cur.getUTCDate() + n);
        const ds = cur.toISOString().slice(0, 10);
        if (ds < todayStr || booked.includes(ds) || blocked.includes(ds)) {
          ok = false;
          break;
        }
      }
      if (ok) {
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 3);
        return {
          checkIn: start.toISOString().slice(0, 10),
          checkOut: end.toISOString().slice(0, 10)
        };
      }
    }
    const fbStart = new Date(baseDate);
    fbStart.setUTCDate(fbStart.getUTCDate() + 1);
    const fbEnd = new Date(fbStart);
    fbEnd.setUTCDate(fbEnd.getUTCDate() + 3);
    return {
      checkIn: fbStart.toISOString().slice(0, 10),
      checkOut: fbEnd.toISOString().slice(0, 10)
    };
  },

  async openListingDetail(listingId) {
    try {
      const res = await this.api(`/api/listings/${listingId}`);
      this.state.selectedListing = res.listing;
      this.state.currentView = 'listing-detail';

      if (this.state.filters.checkIn && this.state.filters.checkOut) {
        this.state.bookingDraft.checkIn = this.state.filters.checkIn;
        this.state.bookingDraft.checkOut = this.state.filters.checkOut;
      } else {
        const defRange = this.findDefaultAvailableRange(res.listing);
        this.state.bookingDraft.checkIn = defRange.checkIn;
        this.state.bookingDraft.checkOut = defRange.checkOut;
      }
      this.state.bookingDraft.adults = Math.min(this.state.selectedListing.maxAdults, 2);
      this.state.bookingDraft.children = 0;
      this.availabilityPickingCheckout = false;
      this.availabilityCalViewDate = this.parseDateToMonthStart(this.state.bookingDraft.checkIn);
      this.detailCalendarViewDate = this.parseDateToMonthStart(this.state.bookingDraft.checkIn);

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
      if (calc && calc.valid) {
        const effectivePrice = (l.discountPrice && Number(l.discountPrice) < Number(l.basePrice))
          ? Number(l.discountPrice)
          : Number(l.basePrice);
        const totalPrice = (calc.nights || 1) * effectivePrice;
        const taxAmount = Math.round(totalPrice * 0.08);
        const serviceFee = Math.round(totalPrice * 0.04);
        const cleaningFee = Math.round(totalPrice * 0.0432);
        const accommodationTotal = Math.max(0, totalPrice - taxAmount - serviceFee - cleaningFee);
        calc.totalPrice = totalPrice;
        calc.taxAmount = taxAmount;
        calc.serviceFee = serviceFee;
        calc.cleaningFee = cleaningFee;
        calc.accommodationTotal = accommodationTotal;
        calc.hostNetPayout = accommodationTotal + cleaningFee;
      }
      this.state.bookingDraft.calcResult = calc;
    } catch (err) {
      this.state.bookingDraft.calcResult = err.data || { valid: false, error: err.message };
    }
  },

  renderListingDetailView() {
    const l = this.state.selectedListing;
    if (!l) return `<div class="panel-card">İlan yükleniyor...</div>`;

    const isFav = this.state.favoriteIds.includes(l.id);
    const photos = this.getOrderedListingPhotos(l);
    const heroPhotos = photos.slice(0, Math.min(3, photos.length));
    const extraPhotoCount = Math.max(0, photos.length - heroPhotos.length);
    const d = this.state.bookingDraft;
    const calc = d.calcResult;
    const policy = POLICY_META[l.cancellationPolicy] || POLICY_META.esnek;

    const todayStr = this.getTodayDateStr();
    const MONTHS_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const MONTHS_SHORT_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const availViewDate = this.availabilityCalViewDate || (d.checkIn ? this.parseDateToMonthStart(d.checkIn) : this.getCurrentMonthStart());
    const availYear = availViewDate.getFullYear();
    const availMonth = availViewDate.getMonth();
    const availMonthTitle = `${MONTHS_TR[availMonth]} ${availYear}`;
    const availMonthShort = MONTHS_SHORT_TR[availMonth];
    const totalMonthDays = new Date(availYear, availMonth + 1, 0).getDate();
    let firstWeekday = new Date(availYear, availMonth, 1).getDay();
    firstWeekday = firstWeekday === 0 ? 7 : firstWeekday; // 1=Pzt .. 7=Paz

    const calDays = [];
    for (let e = 1; e < firstWeekday; e++) {
      calDays.push({ empty: true });
    }
    for (let day = 1; day <= totalMonthDays; day++) {
      const mStr = String(availMonth + 1).padStart(2, '0');
      const dStr = String(day).padStart(2, '0');
      const dateStr = `${availYear}-${mStr}-${dStr}`;
      const isPast = dateStr < todayStr;
      const isBooked = !isPast && (l.bookedDates || []).includes(dateStr);
      const isBlocked = !isPast && !isBooked && (l.blockedDates || []).includes(dateStr);
      const isUnavailable = isPast || isBooked || isBlocked;
      const isSelected = !isUnavailable && Boolean(d.checkIn && d.checkOut && dateStr >= d.checkIn && dateStr < d.checkOut);
      const isCheckIn = !isUnavailable && d.checkIn === dateStr;
      const isCheckOut = !isUnavailable && d.checkOut === dateStr;
      calDays.push({ empty: false, day, dateStr, isPast, isBooked, isBlocked, isUnavailable, isSelected, isCheckIn, isCheckOut });
    }

    const isOwnListing = Boolean(this.state.user && Number(this.state.user.id) === Number(l.hostId));
    const canManageOwnListing = Boolean(this.state.user && ['host', 'admin'].includes(this.state.user.role));

    return `
      <div style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <button class="btn btn-outline btn-sm" onclick="app.navigate('explore')">← İlanlara Dön</button>
        <div style="display:flex;gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="app.toggleFavorite(${l.id})">
            ${isFav ? '❤️ Kaydedildi' : '🤍 Kaydet'}
          </button>
          ${this.state.user && (Number(this.state.user.id) === Number(l.hostId) || this.state.user.role === 'admin') && canManageOwnListing ? `
            <button class="btn btn-dark btn-sm" onclick="app.navigate('wizard', ${l.id})">✏️ Düzenle</button>
          ` : ''}
        </div>
      </div>

      <div style="margin-bottom:16px;">
        <h1 style="font-size:1.65rem;font-weight:700;letter-spacing:-0.02em;margin-bottom:6px;">${this.escapeHtml(l.title)}</h1>
        <div style="display:flex;align-items:center;gap:10px;color:var(--slate-600);font-size:0.88rem;flex-wrap:wrap;">
          <span>★ <strong>${l.rating > 0 ? l.rating.toFixed(1) : 'Yeni'}</strong> (${l.reviewCount} değerlendirme)</span>
          <span>·</span>
          <span>📍 ${this.escapeHtml(l.district)}, ${this.escapeHtml(l.city)}</span>
          <span>·</span>
          <span class="status-pill active" style="font-size:0.74rem;">${this.escapeHtml(l.categoryLabel)}</span>
        </div>
      </div>

      ${(() => {
        const ratios = heroPhotos.map(p => (p.width && p.height) ? Math.max(0.45, Math.min(2.6, Number(p.width) / Number(p.height))) : 1.35);
        const sumRatio = ratios.reduce((a, b) => a + b, 0);
        const maxRowH = heroPhotos.length === 1 ? 440 : 430;
        const gapTotal = Math.max(0, heroPhotos.length - 1) * 12;
        const maxGridW = Math.round(maxRowH * sumRatio + gapTotal);
        return `
      <div class="gallery-grid ${heroPhotos.length === 1 ? 'gallery-single' : 'gallery-row-multi'}"
           id="detailGalleryGrid"
           style="max-width:${maxGridW}px;">
        ${heroPhotos.map((p, idx) => {
          const r = ratios[idx];
          const isLastHero = idx === heroPhotos.length - 1;
          return `
            <div class="gallery-tile ${idx === 0 ? 'gallery-main' : ''}"
                 style="flex:${r.toFixed(4)} 1 0%;aspect-ratio:${r.toFixed(4)};"
                 onclick="app.openListingPhotoLightbox(${idx}, 'slide')">
              <img src="${this.escapeHtml(p.url)}"
                   alt="${this.escapeHtml(p.caption || l.title)}"
                   onload="app.syncDetailGalleryTileRatio(this)" />
              ${isLastHero && extraPhotoCount > 0 ? `
                <button type="button"
                        class="gallery-more-corner-btn"
                        onclick="event.stopPropagation(); app.openListingPhotoLightbox(0, 'grid')"
                        title="Tüm ${photos.length} fotoğrafı görüntüle">
                  <span>📷</span>
                  <span>+${extraPhotoCount} görsel</span>
                </button>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
        `;
      })()}

      <div class="detail-layout">
        <div>
          <div class="panel-card">
            <!-- EV SAHİBİ VE ÖZET -->
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding-bottom:18px;border-bottom:1px solid var(--slate-200);">
              <div>
                <h2 style="font-size:1.18rem;font-weight:700;">${this.escapeHtml(l.host ? l.host.name : 'StayNova')} ev sahipliğinde ${this.escapeHtml(l.categoryLabel.toLowerCase())}</h2>
                <p style="color:var(--slate-500);font-size:0.88rem;margin-top:3px;">
                  ${l.maxGuests || (l.maxAdults + l.maxChildren)} misafir · ${l.bedrooms} yatak odası · ${l.beds} yatak · ${l.bathrooms} banyo
                </p>
              </div>
              ${l.host ? `
                <div style="display:flex;align-items:center;gap:10px;">
                  <img src="${this.escapeHtml(l.host.avatar)}" style="width:46px;height:46px;border-radius:50%;object-fit:cover;" />
                  ${isOwnListing
                    ? `<span class="status-pill active" style="font-size:0.78rem;padding:6px 12px;">🏠 Sizin İlanınız</span>`
                    : `<button class="btn btn-outline btn-sm" onclick="app.openAskHostModal(${l.id}, ${l.host.id}, '${this.escapeHtml(l.host.name)}')">💬 Mesaj Gönder</button>`
                  }
                </div>
              ` : ''}
            </div>

            <!-- 3 ÖNE ÇIKAN ÖZELLİK (AIRBNB MODELİ) -->
            <div style="padding:18px 0;border-bottom:1px solid var(--slate-200);display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;gap:14px;align-items:flex-start;">
                <span style="font-size:1.25rem;line-height:1.2;">🔑</span>
                <div>
                  <div style="font-weight:700;font-size:0.92rem;color:var(--slate-900);">Kendi kendine kolay giriş</div>
                  <div style="font-size:0.82rem;color:var(--slate-500);">Anahtar kutusu veya akıllı kilit ile hızlıca giriş yapabilirsiniz.</div>
                </div>
              </div>
              <div style="display:flex;gap:14px;align-items:flex-start;">
                <span style="font-size:1.25rem;line-height:1.2;">📍</span>
                <div>
                  <div style="font-weight:700;font-size:0.92rem;color:var(--slate-900);">Harika konum</div>
                  <div style="font-size:0.82rem;color:var(--slate-500);">Yakın zamanda konaklayan misafirler konuma tam puan verdi.</div>
                </div>
              </div>
              <div style="display:flex;gap:14px;align-items:flex-start;">
                <span style="font-size:1.25rem;line-height:1.2;">🛡️</span>
                <div>
                  <div style="font-weight:700;font-size:0.92rem;color:var(--slate-900);">${policy.label} iptal imkanı</div>
                  <div style="font-size:0.82rem;color:var(--slate-500);">${policy.desc}</div>
                </div>
              </div>
            </div>

            <!-- AÇIKLAMA -->
            <div style="padding:18px 0;border-bottom:1px solid var(--slate-200);">
              <h3 style="font-size:1.02rem;font-weight:700;margin-bottom:8px;">Bu mekan hakkında</h3>
              <p style="color:var(--slate-700);font-size:0.92rem;line-height:1.65;white-space:pre-line;">${this.escapeHtml(l.description)}</p>
            </div>

            <!-- OLANAKLAR -->
            <div style="padding:18px 0 4px;">
              <h3 style="font-size:1.02rem;font-weight:700;margin-bottom:12px;">Sunulan olanaklar</h3>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:10px;">
                ${(l.amenities || []).map(aKey => {
                  const m = AMENITY_META[aKey] || { icon: '✓', label: aKey };
                  return `<div style="display:flex;align-items:center;gap:8px;padding:9px 12px;background:var(--slate-50);border-radius:10px;font-size:0.86rem;font-weight:500;"><span>${m.icon}</span><span>${m.label}</span></div>`;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- MODERN & RENK UYUMLU MÜSAİTLİK TAKVİMİ -->
          <div class="panel-card availability-calendar-panel">
            <div class="availability-cal-header">
              <div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  <h3 style="font-size:1.1rem;font-weight:700;margin:0;color:var(--slate-900);display:flex;align-items:center;gap:8px;">
                    <span style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:10px;background:rgba(255,56,92,0.1);color:var(--brand);font-size:1rem;">📅</span>
                    Müsaitlik Takvimi
                  </h3>
                  <div class="availability-cal-nav">
                    <button type="button" class="cal-nav-btn" onclick="app.changeAvailabilityCalendarMonth(-1, event)" title="Önceki Ay" aria-label="Önceki Ay">‹</button>
                    <span class="availability-cal-month-label">${availMonthTitle}</span>
                    <button type="button" class="cal-nav-btn" onclick="app.changeAvailabilityCalendarMonth(1, event)" title="Sonraki Ay" aria-label="Sonraki Ay">›</button>
                  </div>
                </div>
                <p style="font-size:0.78rem;color:var(--slate-500);margin:6px 0 0 40px;">Sağ ve sol ok tuşlarıyla diğer aylara geçebilir, giriş ve çıkış tarihlerinizi takvim üzerinden seçebilirsiniz.</p>
              </div>
              <div class="cal-legend-pills">
                <span class="cal-legend-item available">
                  <span class="cal-legend-dot available"></span> Müsait
                </span>
                <span class="cal-legend-item selected">
                  <span class="cal-legend-dot selected"></span> Seçili
                </span>
                <span class="cal-legend-item booked">
                  <span class="cal-legend-dot booked"></span> Dolu
                </span>
                <span class="cal-legend-item past">
                  <span class="cal-legend-dot past"></span> Geçmiş
                </span>
              </div>
            </div>

            <div class="calendar-box">
              <div class="calendar-weekdays-row">
                ${['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map(dn => `<div class="cal-day-header">${dn}</div>`).join('')}
              </div>
              <div class="calendar-grid">
                ${calDays.map(item => {
                  if (item.empty) {
                    return `<div class="cal-day empty" aria-hidden="true"></div>`;
                  }
                  const stateClass = item.isPast
                    ? 'past disabled'
                    : (item.isBooked || item.isBlocked)
                      ? 'booked'
                      : item.isSelected
                        ? `selected ${item.isCheckIn ? 'is-checkin' : ''}`
                        : item.isCheckOut
                          ? 'available is-checkout'
                          : 'available';
                  const subLabel = item.isPast
                    ? 'Geçmiş'
                    : (item.isBooked || item.isBlocked)
                      ? 'Dolu'
                      : item.isSelected
                        ? (item.isCheckIn ? 'Giriş' : 'Seçili')
                        : item.isCheckOut
                          ? 'Çıkış'
                          : availMonthShort;
                  return `
                  <div class="cal-day ${stateClass}"
                       onclick="app.selectCalendarDay('${item.dateStr}', ${item.isUnavailable}, ${item.isPast})"
                       title="${item.dateStr}${item.isPast ? ' (Geçmiş Tarih)' : item.isBooked ? ' (Rezerve / Dolu)' : item.isBlocked ? ' (Kapalı)' : ' (Müsait - Seçmek için tıklayın)'}">
                    <span class="cal-day-num">${item.day}</span>
                    <span class="cal-day-sub">${subLabel}</span>
                  </div>
                `}).join('')}
              </div>
            </div>
          </div>

          <!-- SADELEŞTİRİLMİŞ DEĞERLENDİRMELER -->
          <div class="panel-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px;">
              <h3 style="font-size:1.15rem;font-weight:700;margin:0;">
                ★ ${l.rating > 0 ? l.rating.toFixed(1) : 'Yeni'} · ${l.reviewCount} Değerlendirme
              </h3>
            </div>

            ${l.reviewCount > 0 ? (() => {
              const rb = l.ratingBreakdown || {};
              const criteriaRows = [
                { icon: '✨', label: 'Temizlik', val: Number(rb.cleanliness || 5) },
                { icon: '📍', label: 'Konum', val: Number(rb.location || 5) },
                { icon: '💬', label: 'İletişim', val: Number(rb.communication || 5) },
                { icon: '✅', label: 'Doğruluk', val: Number(rb.accuracy !== undefined ? rb.accuracy : 5) },
                { icon: '🔑', label: 'Giriş Kolaylığı', val: Number(rb.checkin !== undefined ? rb.checkin : 5) },
                { icon: '💎', label: 'Fiyat / Perf.', val: Number(rb.value !== undefined ? rb.value : 5) },
                { icon: '🛡️', label: 'Güvenlik', val: Number(rb.safety !== undefined ? rb.safety : 5) }
              ];
              return `
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:10px;background:var(--slate-50);padding:14px;border-radius:14px;margin-bottom:18px;border:1px solid var(--slate-200);">
                  ${criteriaRows.map(cr => {
                    const pct = Math.min(100, Math.max(0, Math.round((cr.val / 5) * 100)));
                    const isLow = cr.val < 2.5;
                    return `
                      <div style="background:var(--surface, #fff);border:1px solid ${isLow ? 'rgba(225,29,72,0.35)' : 'var(--slate-200)'};border-radius:10px;padding:9px 11px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.74rem;color:var(--slate-500);margin-bottom:4px;">
                          <span>${cr.icon} ${cr.label}</span>
                          <strong style="font-size:0.86rem;color:${isLow ? '#e11d48' : 'var(--slate-900)'};">${cr.val.toFixed(1)}</strong>
                        </div>
                        <div style="height:5px;border-radius:999px;background:var(--slate-200);overflow:hidden;">
                          <div style="width:${pct}%;height:100%;border-radius:999px;background:${isLow ? '#e11d48' : 'var(--brand)'};"></div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `;
            })() : ''}

            <div style="display:flex;flex-direction:column;gap:12px;">
              ${(l.reviews || []).length === 0 ? `<p style="color:var(--slate-500);font-size:0.9rem;">Henüz değerlendirme yapılmamış.</p>` : ''}
              ${(l.reviews || []).map(rv => `
                <div style="border:1px solid var(--slate-200);border-radius:14px;padding:14px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <img src="${this.escapeHtml(rv.guestAvatar)}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;" />
                      <div>
                        <div style="font-weight:700;font-size:0.88rem;">${this.escapeHtml(rv.guestName)}</div>
                        <div style="font-size:0.75rem;color:var(--slate-500);">★ ${rv.overallRating}</div>
                      </div>
                    </div>
                  </div>
                  <p style="font-size:0.88rem;color:var(--slate-700);margin:0;">${this.escapeHtml(rv.comment)}</p>
                  ${rv.hostReply ? `
                    <div style="margin-top:8px;background:var(--slate-50);border-left:3px solid var(--brand);padding:8px 12px;border-radius:8px;font-size:0.82rem;">
                      <strong>Ev Sahibi:</strong> ${this.escapeHtml(rv.hostReply)}
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- SAĞ REZERVASYON KARTI -->
        <div class="booking-sticky-card">
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:16px;">
            <div>
              ${(() => {
                const discInfo = (app.getListingDiscountInfo) ? app.getListingDiscountInfo(l) : { hasDiscount: false };
                if (discInfo.hasDiscount) {
                  return `
                    <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                      <span style="font-size:1.5rem;font-weight:700;color:var(--brand);">${this.formatPrice(discInfo.discountPrice)}</span>
                      <span style="text-decoration:line-through;color:var(--slate-400);font-size:0.95rem;">${this.formatPrice(discInfo.basePrice)}</span>
                      <span style="color:var(--slate-500);font-size:0.84rem;">/ gece</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <span class="discount-badge" style="background:#b91c1c;color:#fff;font-size:0.72rem;font-weight:700;padding:2px 8px;border-radius:6px;">
                        📉 ${this.formatPrice(discInfo.diffPrice)} düştü
                      </span>
                      ${discInfo.displayNote ? `<span style="font-size:0.74rem;color:var(--slate-600);">(${this.escapeHtml(discInfo.displayNote)})</span>` : ''}
                    </div>
                  `;
                }
                return `
                  <span style="font-size:1.45rem;font-weight:700;">${this.formatPrice(l.basePrice)}</span>
                  <span style="color:var(--slate-500);font-size:0.84rem;"> / gece</span>
                `;
              })()}
            </div>
            <span class="rating-pill">★ ${l.rating > 0 ? l.rating.toFixed(1) : 'Yeni'}</span>
          </div>

          ${isOwnListing ? `
            <div style="background:rgba(255,56,92,0.08);border:1.5px solid rgba(255,56,92,0.28);border-radius:16px;padding:18px 16px;text-align:center;">
              <div style="font-size:1.7rem;margin-bottom:6px;">🏠</div>
              <div style="font-weight:800;font-size:0.98rem;color:var(--slate-900);margin-bottom:6px;">
                Bu İlan Size Aittir
              </div>
              <p style="font-size:0.83rem;color:var(--slate-600);line-height:1.55;margin:0 0 14px;">
                Kendi yayınladığınız mülke rezervasyon yapamazsınız. Fiyat, takvim veya ilan bilgilerini aşağıdan yönetebilirsiniz.
              </p>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${canManageOwnListing ? `
                  <button type="button" class="btn btn-dark" style="width:100%;" onclick="app.navigate('wizard', ${l.id})">
                    ✏️ İlanı Düzenle
                  </button>
                  <button type="button" class="btn btn-outline" style="width:100%;" onclick="app.navigate('host-dashboard')">
                    📋 İlan Yönetimine Git
                  </button>
                ` : `
                  <button type="button" class="btn btn-outline" style="width:100%;" onclick="app.switchUserRole('host')">
                    🏠 Düzenlemek İçin Ev Sahipliği Moduna Geç
                  </button>
                `}
              </div>
            </div>
          ` : `
          <!-- MODERN AIRBNB TARZI GİRİŞ & ÇIKIŞ TARİH SEÇİCİ -->
          <div class="detail-date-picker-wrapper" style="position:relative;margin-bottom:12px;">
            <div class="detail-date-picker-card ${this.openDetailDatePickerPopover ? 'is-open' : ''}" id="detailDatePickerCard"
                 style="display:grid;grid-template-columns:1fr 1fr;border:1.5px solid ${this.openDetailDatePickerPopover ? 'var(--brand)' : 'var(--slate-300)'};border-radius:14px;overflow:hidden;box-shadow:${this.openDetailDatePickerPopover ? '0 0 0 3px rgba(255,56,92,0.12)' : '0 1px 3px rgba(0,0,0,0.04)'};transition:all 0.2s ease;">
              
              <div class="detail-date-box ${this.detailDateActiveField === 'checkIn' && this.openDetailDatePickerPopover ? 'active-box' : ''}"
                   style="padding:10px 14px;cursor:pointer;border-right:1px solid var(--slate-200);background:${this.detailDateActiveField === 'checkIn' && this.openDetailDatePickerPopover ? 'rgba(255,56,92,0.12)' : 'transparent'};transition:background 0.15s;"
                   onclick="app.openDetailDatePicker('checkIn', event)">
                <div style="font-size:0.66rem;font-weight:700;color:var(--slate-500);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:2px;">
                  GİRİŞ
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;">
                  <span id="detailCheckInText" style="font-size:0.9rem;font-weight:600;color:${d.checkIn ? 'var(--slate-900)' : 'var(--slate-400)'};">
                    ${d.checkIn ? this.formatDisplayDate(d.checkIn) : 'Tarih ekle'}
                  </span>
                  <span style="font-size:0.7rem;color:var(--slate-400);">▾</span>
                </div>
              </div>

              <div class="detail-date-box ${this.detailDateActiveField === 'checkOut' && this.openDetailDatePickerPopover ? 'active-box' : ''}"
                   style="padding:10px 14px;cursor:pointer;background:${this.detailDateActiveField === 'checkOut' && this.openDetailDatePickerPopover ? 'rgba(255,56,92,0.12)' : 'transparent'};transition:background 0.15s;"
                   onclick="app.openDetailDatePicker('checkOut', event)">
                <div style="font-size:0.66rem;font-weight:700;color:var(--slate-500);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:2px;">
                  ÇIKIŞ
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;">
                  <span id="detailCheckOutText" style="font-size:0.9rem;font-weight:600;color:${d.checkOut ? 'var(--slate-900)' : 'var(--slate-400)'};">
                    ${d.checkOut ? this.formatDisplayDate(d.checkOut) : 'Tarih ekle'}
                  </span>
                  <span style="font-size:0.7rem;color:var(--slate-400);">▾</span>
                </div>
              </div>
            </div>

            <div id="detailDatesPopoverMenu" class="custom-popover-menu custom-calendar-popover"
                 onclick="event.stopPropagation()"
                 style="display:${this.openDetailDatePickerPopover ? 'block' : 'none'};right:0;left:auto;top:calc(100% + 8px);width:370px;z-index:100;">
              ${this.renderDetailDatePickerHtml ? this.renderDetailDatePickerHtml() : ''}
            </div>
          </div>

          <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:8px 14px;margin-bottom:14px;">
            <div class="guest-stepper-row" style="padding:6px 0;">
              <div class="guest-stepper-info">
                <div class="guest-stepper-title" style="font-size:0.84rem;">Yetişkin</div>
                <div class="guest-stepper-desc">Maks. ${l.maxAdults}</div>
              </div>
              <div class="stepper-controls">
                <button type="button" class="stepper-btn" style="width:28px;height:28px;" ${Number(d.adults) <= 1 ? 'disabled' : ''} onclick="app.updateBookingDraftField('adults', Math.max(1, Number(app.state.bookingDraft.adults) - 1))">−</button>
                <span class="stepper-value">${d.adults}</span>
                <button type="button" class="stepper-btn" style="width:28px;height:28px;" ${Number(d.adults) >= l.maxAdults ? 'disabled' : ''} onclick="app.updateBookingDraftField('adults', Math.min(${l.maxAdults}, Number(app.state.bookingDraft.adults) + 1))">+</button>
              </div>
            </div>
            <div class="guest-stepper-row" style="padding:6px 0 2px;">
              <div class="guest-stepper-info">
                <div class="guest-stepper-title" style="font-size:0.84rem;">Çocuk</div>
                <div class="guest-stepper-desc">Maks. ${l.maxChildren}</div>
              </div>
              <div class="stepper-controls">
                <button type="button" class="stepper-btn" style="width:28px;height:28px;" ${Number(d.children) <= 0 ? 'disabled' : ''} onclick="app.updateBookingDraftField('children', Math.max(0, Number(app.state.bookingDraft.children) - 1))">−</button>
                <span class="stepper-value">${d.children}</span>
                <button type="button" class="stepper-btn" style="width:28px;height:28px;" ${Number(d.children) >= l.maxChildren ? 'disabled' : ''} onclick="app.updateBookingDraftField('children', Math.min(${l.maxChildren}, Number(app.state.bookingDraft.children) + 1))">+</button>
              </div>
            </div>
          </div>

          ${calc && !calc.valid ? `
            <div style="background:var(--rose-100);color:var(--rose-600);padding:10px 12px;border-radius:10px;font-size:0.82rem;font-weight:600;margin:10px 0;">
              🚫 ${this.escapeHtml(calc.error)}
            </div>
          ` : ''}

          ${calc && calc.valid ? `
            <button class="btn btn-primary" style="width:100%;padding:13px;font-size:0.96rem;margin-bottom:14px;" onclick="app.openPaymentModal()">
              Rezerve Et
            </button>

            <div class="price-breakdown-card" style="margin-bottom:0;">
              <div class="breakdown-row">
                <span>${calc.nights} gece net konaklama</span>
                <span>${this.formatPrice(calc.accommodationTotal)}</span>
              </div>
              <div class="breakdown-row">
                <span>Temizlik ücreti (Dahil)</span>
                <span>${this.formatPrice(calc.cleaningFee)}</span>
              </div>
              <div class="breakdown-row">
                <span>KDV ve hizmet bedeli (Dahil)</span>
                <span>${this.formatPrice((calc.serviceFee || 0) + (calc.taxAmount || 0))}</span>
              </div>
              <div class="breakdown-row total">
                <span>Toplam</span>
                <span style="color:var(--brand);">${this.formatPrice(calc.totalPrice)}</span>
              </div>
            </div>
          ` : `
            <div style="text-align:center;padding:12px;color:var(--slate-500);font-size:0.9rem;font-weight:600;">Müsait Tarih Seçiniz</div>
          `}
          `}
        </div>
      </div>
    `;
  },

  async updateBookingDraftField(field, value) {
    const todayStr = this.getTodayDateStr ? this.getTodayDateStr() : new Date().toLocaleDateString('sv-SE');
    if (field === 'checkIn' && value && value < todayStr) {
      this.toast('Giriş tarihi bugünden önceki bir tarih olamaz.', 'error');
      this.state.bookingDraft.checkIn = todayStr;
      await this.recalculateBookingDraft();
      this.renderAll();
      return;
    }
    if (field === 'checkOut' && value && this.state.bookingDraft.checkIn && value <= this.state.bookingDraft.checkIn) {
      this.toast('Çıkış tarihi giriş tarihinden sonraki bir gün olmalıdır.', 'error');
      return;
    }
    this.state.bookingDraft[field] = field === 'adults' || field === 'children' ? Number(value) : value;
    await this.recalculateBookingDraft();
    this.renderAll();
  },

  formatDisplayDate(dateStr, short = false) {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      const day = parseInt(parts[2], 10);
      const mIdx = parseInt(parts[1], 10) - 1;
      const year = parts[0];
      const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
      const mName = months[mIdx] || parts[1];
      if (short) {
        return `${day} ${mName}`;
      }
      return `${day} ${mName} ${year}`;
    } catch (_) {
      return dateStr;
    }
  },

  openDetailDatePicker(field = 'checkIn', event) {
    if (event) event.stopPropagation();
    this.openDetailDatePickerPopover = true;
    this.detailDateActiveField = field;
    const d = this.state.bookingDraft || {};
    const targetDateStr = field === 'checkOut' && d.checkOut ? d.checkOut : d.checkIn;
    this.detailCalendarViewDate = targetDateStr ? this.parseDateToMonthStart(targetDateStr) : this.getCurrentMonthStart();
    this.syncDetailDatePickerDom();
  },

  closeDetailDatePicker() {
    this.openDetailDatePickerPopover = false;
    this.syncDetailDatePickerDom();
  },

  setDetailDateActiveField(field, event) {
    if (event) event.stopPropagation();
    this.detailDateActiveField = field;
    this.syncDetailDatePickerDom();
  },

  changeDetailCalendarMonth(delta, event) {
    if (event) event.stopPropagation();
    const d = this.state.bookingDraft;
    const cur = this.detailCalendarViewDate || (d.checkIn ? this.parseDateToMonthStart(d.checkIn) : this.getCurrentMonthStart());
    this.detailCalendarViewDate = new Date(cur.getFullYear(), cur.getMonth() + delta, 1);
    this.syncDetailDatePickerDom();
  },

  async onDetailCalendarDayClick(dateStr, event) {
    if (event) event.stopPropagation();
    const todayStr = this.getTodayDateStr();
    if (dateStr < todayStr) {
      this.toast('Geçmiş bir tarihe rezervasyon yapılamaz.', 'error');
      return;
    }
    const d = this.state.bookingDraft;
    const active = this.detailDateActiveField || 'checkIn';

    if (active === 'checkIn') {
      d.checkIn = dateStr;
      if (d.checkOut && dateStr >= d.checkOut) {
        d.checkOut = '';
      }
      this.detailDateActiveField = 'checkOut';
    } else {
      if (!d.checkIn || dateStr <= d.checkIn) {
        d.checkIn = dateStr;
        d.checkOut = '';
        this.detailDateActiveField = 'checkOut';
      } else {
        d.checkOut = dateStr;
        this.openDetailDatePickerPopover = false;
      }
    }

    if (d.checkIn) {
      this.availabilityCalViewDate = this.parseDateToMonthStart(d.checkIn);
    }
    await this.recalculateBookingDraft();
    this.renderAll();
  },

  async clearDetailDates(event) {
    if (event) event.stopPropagation();
    this.state.bookingDraft.checkIn = '';
    this.state.bookingDraft.checkOut = '';
    this.detailDateActiveField = 'checkIn';
    await this.recalculateBookingDraft();
    this.renderAll();
  },

  syncDetailDatePickerDom() {
    const menu = document.getElementById('detailDatesPopoverMenu');
    if (menu) {
      menu.style.display = this.openDetailDatePickerPopover ? 'block' : 'none';
      if (this.openDetailDatePickerPopover) {
        menu.innerHTML = this.renderDetailDatePickerHtml();
      }
    }
    const card = document.getElementById('detailDatePickerCard');
    if (card) {
      card.classList.toggle('is-open', Boolean(this.openDetailDatePickerPopover));
      if (this.openDetailDatePickerPopover) {
        card.style.borderColor = 'var(--brand)';
        card.style.boxShadow = '0 0 0 3px rgba(255,56,92,0.12)';
      } else {
        card.style.borderColor = 'var(--slate-300)';
        card.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
      }
      const inBox = card.children[0];
      const outBox = card.children[1];
      if (inBox) {
        const isInActive = this.detailDateActiveField === 'checkIn' && this.openDetailDatePickerPopover;
        inBox.classList.toggle('active-box', Boolean(isInActive));
        inBox.style.background = isInActive ? 'rgba(255,56,92,0.12)' : 'transparent';
      }
      if (outBox) {
        const isOutActive = this.detailDateActiveField === 'checkOut' && this.openDetailDatePickerPopover;
        outBox.classList.toggle('active-box', Boolean(isOutActive));
        outBox.style.background = isOutActive ? 'rgba(255,56,92,0.12)' : 'transparent';
      }
    }
  },

  renderDetailDatePickerHtml() {
    const l = this.state.selectedListing;
    const d = this.state.bookingDraft;
    const viewDate = this.detailCalendarViewDate || (d.checkIn ? this.parseDateToMonthStart(d.checkIn) : this.getCurrentMonthStart());
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const MONTHS_TR = [
      'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
      'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ];
    const monthTitle = `${MONTHS_TR[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();

    let startDayOfWeek = firstDay.getDay();
    startDayOfWeek = startDayOfWeek === 0 ? 7 : startDayOfWeek;

    const days = [];
    for (let i = 1; i < startDayOfWeek; i++) {
      days.push({ empty: true });
    }

    const todayStr = this.getTodayDateStr();
    const bookedDates = (l && l.bookedDates) || [];
    const blockedDates = (l && l.blockedDates) || [];

    for (let day = 1; day <= totalDays; day++) {
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(day).padStart(2, '0');
      const dateStr = `${year}-${mStr}-${dStr}`;
      const isPast = dateStr < todayStr;
      const isBooked = !isPast && bookedDates.includes(dateStr);
      const isBlocked = !isPast && !isBooked && blockedDates.includes(dateStr);
      const isUnavailable = isPast || isBooked || isBlocked;
      const isStart = !isUnavailable && d.checkIn === dateStr;
      const isEnd = !isUnavailable && d.checkOut === dateStr;
      const inRange = !isUnavailable && Boolean(d.checkIn && d.checkOut && dateStr > d.checkIn && dateStr < d.checkOut);

      days.push({
        empty: false,
        day,
        dateStr,
        isPast,
        isBooked,
        isBlocked,
        isUnavailable,
        isStart,
        isEnd,
        inRange
      });
    }

    const nights = (d.checkIn && d.checkOut && d.checkOut > d.checkIn)
      ? Math.round((new Date(d.checkOut) - new Date(d.checkIn)) / (1000 * 60 * 60 * 24))
      : 0;

    const activeTab = this.detailDateActiveField || 'checkIn';

    return `
      <!-- Üst Sekmeler / Aktif Adım -->
      <div class="cal-step-tabs">
        <button type="button" class="date-step-tab ${activeTab === 'checkIn' ? 'active' : ''}"
                onclick="app.setDetailDateActiveField('checkIn', event)">
          <span>Giriş Tarihi</span>
          <strong>${d.checkIn ? this.formatDisplayDate(d.checkIn, true) : 'Tarih Seç'}</strong>
        </button>
        <span style="color:var(--slate-400);font-size:0.85rem;user-select:none;">→</span>
        <button type="button" class="date-step-tab ${activeTab === 'checkOut' ? 'active' : ''}"
                onclick="app.setDetailDateActiveField('checkOut', event)">
          <span>Çıkış Tarihi</span>
          <strong>${d.checkOut ? this.formatDisplayDate(d.checkOut, true) : 'Tarih Seç'}</strong>
        </button>
        ${nights > 0 ? `<span class="nights-pill">${nights} Gece</span>` : ''}
      </div>

      <!-- Ay Başlığı ve Navigasyon -->
      <div class="cal-month-header">
        <button type="button" class="cal-nav-btn" onclick="app.changeDetailCalendarMonth(-1, event)" title="Önceki Ay">‹</button>
        <div style="font-weight:800;font-size:0.95rem;color:var(--slate-900);">
          ${monthTitle}
        </div>
        <button type="button" class="cal-nav-btn" onclick="app.changeDetailCalendarMonth(1, event)" title="Sonraki Ay">›</button>
      </div>

      <!-- Gün Başlıkları -->
      <div class="cal-weekdays-grid">
        <span>Pzt</span><span>Sal</span><span>Çar</span><span>Per</span><span>Cum</span><span>Cmt</span><span>Paz</span>
      </div>

      <!-- Günler Grid -->
      <div class="custom-calendar-grid">
        ${days.map(item => {
          if (item.empty) {
            return `<div class="popover-cal-day empty"></div>`;
          }
          let cls = 'popover-cal-day';
          if (item.isPast) cls += ' is-past';
          if (item.isBooked) cls += ' is-booked';
          if (item.isBlocked) cls += ' is-blocked';
          if (item.isStart) cls += ' range-start';
          if (item.isEnd) cls += ' range-end';
          if (item.inRange) cls += ' in-range';
          return `
            <div class="${cls}"
                 ${item.isUnavailable ? '' : `onclick="app.onDetailCalendarDayClick('${item.dateStr}', event)"`}
                 title="${item.dateStr}${item.isPast ? ' (Geçmiş Gün - Kilitli)' : item.isBooked ? ' (Dolu)' : item.isBlocked ? ' (Kapalı)' : ' (Müsait)'}">
              ${item.day}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Alt Butonlar -->
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;margin-top:10px;border-top:1px solid var(--slate-100);">
        <button type="button" class="btn btn-outline btn-sm" style="font-size:0.75rem;padding:4px 10px;" onclick="app.clearDetailDates(event)">
          Tarihleri Sıfırla
        </button>
        <button type="button" class="btn btn-primary btn-sm" style="font-size:0.75rem;padding:4px 14px;" onclick="app.closeDetailDatePicker()">
          Kapat ✓
        </button>
      </div>
    `;
  },

  async selectCalendarDay(dateStr, isUnavailable, isPast) {
    const l = this.state.selectedListing;
    if (this.state.user && l && Number(l.hostId) === Number(this.state.user.id)) {
      this.toast('Bu ilan size aittir; kendi ilanınıza rezervasyon yapamazsınız.', 'error');
      return;
    }
    const todayStr = this.getTodayDateStr ? this.getTodayDateStr() : new Date().toLocaleDateString('sv-SE');
    if (isPast || dateStr < todayStr) {
      this.toast('Geçmiş bir tarihe randevu veya rezervasyon seçilemez (Bugün veya ileri bir tarih seçiniz).', 'error');
      return;
    }
    if (isUnavailable) {
      this.toast(`${dateStr} tarihi dolu veya kapalıdır (Çift Rezervasyon Önleme Motoru).`, 'error');
      return;
    }
    const d = this.state.bookingDraft;
    if (!this.availabilityPickingCheckout || !d.checkIn || dateStr <= d.checkIn) {
      d.checkIn = dateStr;
      const next = new Date(`${dateStr}T00:00:00Z`);
      next.setUTCDate(next.getUTCDate() + 1);
      d.checkOut = next.toISOString().slice(0, 10);
      this.availabilityPickingCheckout = true;
    } else {
      d.checkOut = dateStr;
      this.availabilityPickingCheckout = false;
    }
    this.detailCalendarViewDate = this.parseDateToMonthStart(d.checkIn);
    await this.recalculateBookingDraft();
    this.renderAll();
  },

  tripsGuestFilterStatus: 'all',
  tripsGuestSearch: '',
  tripsGuestSort: 'newest',
  tripsGuestPage: 1,
  tripsHostFilterStatus: 'all',
  tripsHostSearch: '',
  tripsHostSort: 'newest',
  tripsHostPage: 1,
  tripsPageSize: 5,

  setTripsFilter(scope, key, val, focusInputId = null) {
    if (scope === 'guest') {
      if (key === 'status') this.tripsGuestFilterStatus = val;
      if (key === 'search') this.tripsGuestSearch = val;
      if (key === 'sort') this.tripsGuestSort = val;
      this.tripsGuestPage = 1;
    } else {
      if (key === 'status') this.tripsHostFilterStatus = val;
      if (key === 'search') this.tripsHostSearch = val;
      if (key === 'sort') this.tripsHostSort = val;
      this.tripsHostPage = 1;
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

  setTripsPage(scope, pageNum) {
    if (scope === 'guest') {
      this.tripsGuestPage = Math.max(1, Number(pageNum) || 1);
    } else {
      this.tripsHostPage = Math.max(1, Number(pageNum) || 1);
    }
    this.renderAll();
    const anchorId = scope === 'guest' ? 'tripsGuestSection' : 'tripsHostSection';
    setTimeout(() => {
      const el = document.getElementById(anchorId);
      if (el) {
        const y = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 90);
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 20);
  },

  filterAndSortReservations(list, statusFilter, searchText, sortKey) {
    const q = String(searchText || '').trim().toLocaleLowerCase('tr-TR');
    let arr = (list || []).filter(r => {
      if (statusFilter && statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (q) {
        const hay = `${r.reservationCode || ''} ${r.listingTitle || ''} ${r.listingCity || ''} ${r.guestName || ''} ${r.hostName || ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    arr = arr.slice();
    if (sortKey === 'checkin_asc') {
      arr.sort((a, b) => String(a.checkIn || '').localeCompare(String(b.checkIn || '')));
    } else if (sortKey === 'price_desc') {
      arr.sort((a, b) => Number(b.totalPrice || 0) - Number(a.totalPrice || 0));
    } else if (sortKey === 'price_asc') {
      arr.sort((a, b) => Number(a.totalPrice || 0) - Number(b.totalPrice || 0));
    } else {
      arr.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || (Number(b.id || 0) - Number(a.id || 0)));
    }
    return arr;
  },

  renderTripsPaginationBar(scope, currentPage, totalPages, startIdx, endIdx, totalItems) {
    if (totalPages <= 1) return '';
    const pages = [];
    for (let i = 1; i <= totalPages; i++) pages.push(i);
    return `
      <nav class="explore-pagination-wrap" style="margin-top:18px;padding:14px 16px;" aria-label="Rezervasyon Sayfalama">
        <div class="explore-pagination-info">
          <strong>${startIdx + 1}–${endIdx}</strong> arası gösteriliyor · Toplam <strong>${totalItems}</strong> rezervasyon (Sayfa <strong>${currentPage}</strong> / ${totalPages})
        </div>
        <div class="explore-pagination-controls">
          <button type="button" class="pagination-btn pagination-nav-btn" ${currentPage <= 1 ? 'disabled' : ''} onclick="app.setTripsPage('${scope}', ${currentPage - 1})">
            <span>‹</span><span class="pagination-nav-text">Önceki</span>
          </button>
          <div class="pagination-pages-group">
            ${pages.map(p => `
              <button type="button" class="pagination-btn ${p === currentPage ? 'active' : ''}" onclick="app.setTripsPage('${scope}', ${p})">${p}</button>
            `).join('')}
          </div>
          <button type="button" class="pagination-btn pagination-nav-btn" ${currentPage >= totalPages ? 'disabled' : ''} onclick="app.setTripsPage('${scope}', ${currentPage + 1})">
            <span class="pagination-nav-text">Sonraki</span><span>›</span>
          </button>
        </div>
      </nav>
    `;
  },

  renderTripsView() {
    const guestList = this.state.reservations || [];
    const hostList = this.state.hostReservations || [];
    const isHostOrAdmin = this.state.user && ['host', 'admin'].includes(this.state.user.role);
    const pageSize = this.tripsPageSize || 5;

    const statusBadgeMap = {
      pending: { label: '⏳ Beklemede', cls: 'pending' },
      confirmed: { label: '✅ Onaylandı', cls: 'confirmed' },
      completed: { label: '🏁 Tamamlandı', cls: 'completed' },
      cancelled: { label: '✕ İptal Edildi & İade', cls: 'cancelled' },
      disputed: { label: '⚠️ Anlaşmazlık (Admin İncelemesinde)', cls: 'flagged' }
    };

    const statusTabs = [
      { id: 'all', label: 'Tümü' },
      { id: 'confirmed', label: '✅ Onaylandı' },
      { id: 'pending', label: '⏳ Beklemede' },
      { id: 'completed', label: '🏁 Tamamlandı' },
      { id: 'cancelled', label: '✕ İptal / İade' }
    ];

    // Misafir Rezervasyonları Filtreleme + Sayfalama
    const filteredGuest = this.filterAndSortReservations(guestList, this.tripsGuestFilterStatus, this.tripsGuestSearch, this.tripsGuestSort);
    const guestTotalPages = Math.max(1, Math.ceil(filteredGuest.length / pageSize));
    const guestPage = Math.min(Math.max(1, this.tripsGuestPage || 1), guestTotalPages);
    this.tripsGuestPage = guestPage;
    const guestStart = (guestPage - 1) * pageSize;
    const guestEnd = Math.min(guestStart + pageSize, filteredGuest.length);
    const pagedGuest = filteredGuest.slice(guestStart, guestEnd);

    // Ev Sahibi Gelen Rezervasyonları Filtreleme + Sayfalama
    const filteredHost = this.filterAndSortReservations(hostList, this.tripsHostFilterStatus, this.tripsHostSearch, this.tripsHostSort);
    const hostTotalPages = Math.max(1, Math.ceil(filteredHost.length / pageSize));
    const hostPage = Math.min(Math.max(1, this.tripsHostPage || 1), hostTotalPages);
    this.tripsHostPage = hostPage;
    const hostStart = (hostPage - 1) * pageSize;
    const hostEnd = Math.min(hostStart + pageSize, filteredHost.length);
    const pagedHost = filteredHost.slice(hostStart, hostEnd);

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
        <h1 style="font-size:1.55rem;font-weight:700;margin:0;">🧳 Rezervasyonlarım</h1>
        <button class="btn-create-listing" onclick="app.navigate('explore')">
          <span class="btn-create-plus">+</span>
          <span>YENİ REZERVASYON</span>
        </button>
      </div>

      <div class="panel-card" id="tripsGuestSection">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h2 style="font-size:1.1rem;font-weight:700;margin:0;">Seyahatlerim (${filteredGuest.length}${filteredGuest.length !== guestList.length ? ` / ${guestList.length}` : ''})</h2>
        </div>

        ${guestList.length > 0 ? `
          <div class="list-filter-toolbar">
            <div class="list-filter-pills">
              ${statusTabs.map(t => `
                <button type="button"
                        class="cat-pill ${this.tripsGuestFilterStatus === t.id ? 'active' : ''}"
                        style="padding:6px 12px;font-size:0.78rem;"
                        onclick="app.setTripsFilter('guest', 'status', '${t.id}')">
                  ${t.label}
                </button>
              `).join('')}
            </div>
            <div class="list-filter-inputs">
              <input type="text"
                     id="tripsGuestSearchInput"
                     class="form-control list-filter-search"
                     placeholder="🔍 İlan, şehir veya kod ara..."
                     value="${this.escapeHtml(this.tripsGuestSearch)}"
                     oninput="app.setTripsFilter('guest', 'search', this.value, 'tripsGuestSearchInput')" />
              <select class="form-control list-filter-select"
                      onchange="app.setTripsFilter('guest', 'sort', this.value)">
                <option value="newest" ${this.tripsGuestSort === 'newest' ? 'selected' : ''}>En Yeni</option>
                <option value="checkin_asc" ${this.tripsGuestSort === 'checkin_asc' ? 'selected' : ''}>Giriş Tarihi (Yaklaşan)</option>
                <option value="price_desc" ${this.tripsGuestSort === 'price_desc' ? 'selected' : ''}>Tutar: Yüksekten Düşüğe</option>
                <option value="price_asc" ${this.tripsGuestSort === 'price_asc' ? 'selected' : ''}>Tutar: Düşükten Yükseğe</option>
              </select>
            </div>
          </div>
        ` : ''}

        ${guestList.length === 0 ? `
          <p style="color:var(--slate-500);padding:20px 0;">Henüz bir seyahat rezervasyonunuz bulunmuyor.</p>
        ` : filteredGuest.length === 0 ? `
          <div style="text-align:center;padding:32px 16px;color:var(--slate-500);">
            <div style="font-size:1.8rem;margin-bottom:6px;">🔍</div>
            <div>Seçili filtrelere uygun rezervasyon bulunamadı.</div>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="app.tripsGuestFilterStatus='all'; app.tripsGuestSearch=''; app.tripsGuestPage=1; app.renderAll();">Filtreleri Temizle</button>
          </div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:16px;">
            ${pagedGuest.map(r => {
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
                        <button class="btn btn-danger btn-sm" onclick="app.cancelReservationPrompt(${r.id}, '${r.cancellationPolicy || 'esnek'}', ${r.totalPrice})">✕ İptal Et & İade Al</button>
                      ` : ''}
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          ${this.renderTripsPaginationBar('guest', guestPage, guestTotalPages, guestStart, guestEnd, filteredGuest.length)}
        `}
      </div>

      ${isHostOrAdmin ? `
        <div class="panel-card" id="tripsHostSection">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">🏠 Ev Sahibi Olarak Mülklerime Gelen Rezervasyon Talepleri (${filteredHost.length}${filteredHost.length !== hostList.length ? ` / ${hostList.length}` : ''})</h2>

          ${hostList.length > 0 ? `
            <div class="list-filter-toolbar">
              <div class="list-filter-pills">
                ${statusTabs.map(t => `
                  <button type="button"
                          class="cat-pill ${this.tripsHostFilterStatus === t.id ? 'active' : ''}"
                          style="padding:6px 12px;font-size:0.78rem;"
                          onclick="app.setTripsFilter('host', 'status', '${t.id}')">
                    ${t.label}
                  </button>
                `).join('')}
              </div>
              <div class="list-filter-inputs">
                <input type="text"
                       id="tripsHostSearchInput"
                       class="form-control list-filter-search"
                       placeholder="🔍 Misafir, ilan veya kod ara..."
                       value="${this.escapeHtml(this.tripsHostSearch)}"
                       oninput="app.setTripsFilter('host', 'search', this.value, 'tripsHostSearchInput')" />
                <select class="form-control list-filter-select"
                        onchange="app.setTripsFilter('host', 'sort', this.value)">
                  <option value="newest" ${this.tripsHostSort === 'newest' ? 'selected' : ''}>En Yeni</option>
                  <option value="checkin_asc" ${this.tripsHostSort === 'checkin_asc' ? 'selected' : ''}>Giriş Tarihi (Yaklaşan)</option>
                  <option value="price_desc" ${this.tripsHostSort === 'price_desc' ? 'selected' : ''}>Tutar: Yüksekten Düşüğe</option>
                  <option value="price_asc" ${this.tripsHostSort === 'price_asc' ? 'selected' : ''}>Tutar: Düşükten Yükseğe</option>
                </select>
              </div>
            </div>
          ` : ''}

          ${hostList.length === 0 ? `<p style="color:var(--slate-500);">İlanlarınıza gelen rezervasyon bulunmuyor.</p>` : filteredHost.length === 0 ? `
            <div style="text-align:center;padding:28px 16px;color:var(--slate-500);">
              <div>Seçili filtrelere uygun gelen rezervasyon bulunamadı.</div>
              <button type="button" class="btn btn-outline btn-sm" style="margin-top:10px;" onclick="app.tripsHostFilterStatus='all'; app.tripsHostSearch=''; app.tripsHostPage=1; app.renderAll();">Filtreleri Temizle</button>
            </div>
          ` : `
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
                  ${pagedHost.map(r => {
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
                            ${['pending', 'confirmed'].includes(r.status) ? `<button class="btn btn-dark btn-sm" onclick="app.updateReservationStatus(${r.id}, 'completed')">🏁 Konaklamayı Tamamla</button>` : ''}
                            ${['pending', 'confirmed'].includes(r.status) ? `<button class="btn btn-danger btn-sm" onclick="app.cancelReservationPrompt(${r.id}, '${r.cancellationPolicy || 'esnek'}', ${r.totalPrice}, true)">✕ İptal Et</button>` : ''}
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
            ${this.renderTripsPaginationBar('host', hostPage, hostTotalPages, hostStart, hostEnd, filteredHost.length)}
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

  cancelReservationPrompt(reservationId, policyKey = 'esnek', totalPrice = 0, isHostCancel = false) {
    const allRes = [
      ...(this.state.reservations || []),
      ...(this.state.hostReservations || []),
      ...((this.state.payments && this.state.payments.guestTransactions) || []),
      ...((this.state.payments && this.state.payments.hostTransactions) || [])
    ];
    const target = allRes.find(item => Number(item.id) === Number(reservationId));
    const listingTitle = (target && target.listingTitle) || `Rezervasyon #${reservationId}`;
    const dateRange = target ? `${target.checkIn} → ${target.checkOut} (${target.nights} gece)` : '';
    const effectivePolicyKey = policyKey || (target && target.cancellationPolicy) || 'esnek';
    const effectiveTotal = Number(totalPrice || (target && target.totalPrice) || 0);

    const policy = POLICY_META[effectivePolicyKey] || POLICY_META.esnek;
    const ratio = isHostCancel ? 1.0 : (effectivePolicyKey === 'esnek' ? 1.0 : effectivePolicyKey === 'orta' ? 0.75 : 0.50);
    const expectedRefund = Math.round(effectiveTotal * ratio);

    const titleText = isHostCancel
      ? 'Rezervasyonu İptal Edip Misafire İade Yapmak İstediğinize Emin misiniz?'
      : 'Rezervasyonu İptal Edip İade Almak İstediğinize Emin misiniz?';
    const confirmCheckText = isHostCancel
      ? `Evet, bu rezervasyonu iptal etmek ve misafire <strong>${this.formatPrice(expectedRefund)}</strong> tutarında tam iade yapılmasını onaylıyorum.`
      : `Evet, bu rezervasyonu iptal etmek ve <strong>${this.formatPrice(expectedRefund)}</strong> tutarındaki iade işlemini başlatmak istediğimi onaylıyorum.`;
    const submitBtnText = isHostCancel ? '✕ Evet, İptal Et ve İade Yap' : '✕ Evet, İptal Et ve İade Al';

    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:520px;">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
            <div style="width:46px;height:46px;border-radius:14px;background:rgba(225,29,72,0.12);color:#e11d48;font-size:1.45rem;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              ⚠️
            </div>
            <div>
              <h3 style="margin:0;font-size:1.15rem;font-weight:800;color:var(--slate-900);">
                ${titleText}
              </h3>
              <div style="font-size:0.8rem;color:var(--slate-500);margin-top:2px;">
                Bu işlem geri alınamaz; onayladığınızda rezervasyon iptal edilir ve iade başlatılır.
              </div>
            </div>
          </div>

          <div style="background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;padding:14px;margin:14px 0;font-size:0.86rem;line-height:1.55;">
            <div style="font-weight:800;color:var(--slate-900);margin-bottom:4px;">🏠 ${this.escapeHtml(listingTitle)}</div>
            ${dateRange ? `<div style="font-size:0.8rem;color:var(--slate-500);margin-bottom:8px;">📅 ${this.escapeHtml(dateRange)}</div>` : ''}
            <div><strong>İptal Politikası:</strong> ${policy.label}</div>
            <div style="margin-top:4px;">Ödenen Tutar: <strong>${this.formatPrice(effectiveTotal)}</strong></div>
            <div style="margin-top:4px;color:var(--emerald-600);font-weight:800;">İade Edilecek Tutar (%${Math.round(ratio * 100)}): ${this.formatPrice(expectedRefund)}</div>
            <div style="margin-top:6px;font-size:0.76rem;color:var(--slate-500);">* İptal onaylandığında ilgili tarihler müsaitlik takviminde otomatik olarak serbest bırakılır.</div>
          </div>

          <form onsubmit="event.preventDefault(); app.confirmCancelReservation(${reservationId}, this)">
            <div class="form-group" style="margin-bottom:12px;">
              <label>İptal / Cayma Nedeni</label>
              <input type="text" name="reason" class="form-control" required
                     value="${isHostCancel ? 'Ev sahibi tarafından rezervasyon iptal edildi.' : 'Seyahat planı değişikliği nedeniyle cayma ve iade talebi.'}" />
            </div>

            <label style="display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:10px;background:rgba(225,29,72,0.06);border:1px solid rgba(225,29,72,0.22);margin-bottom:16px;cursor:pointer;font-size:0.82rem;font-weight:600;color:var(--slate-800);">
              <input type="checkbox" name="confirmRefund" required style="margin-top:3px;accent-color:#e11d48;width:16px;height:16px;flex-shrink:0;" />
              <span>${confirmCheckText}</span>
            </label>

            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" class="btn btn-outline" onclick="app.closeModal()">Vazgeç (İptal Etme)</button>
              <button type="submit" class="btn btn-danger">${submitBtnText}</button>
            </div>
          </form>
        </div>
      </div>
    `;
  },

  async confirmCancelReservation(reservationId, form) {
    const fd = new FormData(form);
    if (!fd.get('confirmRefund')) {
      this.toast('Devam etmek için iptal onay kutusunu işaretlemelisiniz.', 'error');
      return;
    }
    const reason = String(fd.get('reason') || 'İptal talebi').trim();
    const allRes = [
      ...(this.state.reservations || []),
      ...(this.state.hostReservations || []),
      ...((this.state.payments && this.state.payments.guestTransactions) || []),
      ...((this.state.payments && this.state.payments.hostTransactions) || [])
    ];
    const target = allRes.find(item => item && Number(item.id) === Number(reservationId));
    this.closeModal();

    // Eğer ödeme gerçek iyzico Sandbox üzerinden alındıysa iyzico iptal/iade çağrısını da canlı çalıştır
    let iyzicoRefundOk = false;
    let iyzicoPid = '';
    if (target && target.payment && typeof window !== 'undefined' && window.location.protocol !== 'file:') {
      const p = target.payment;
      const trxMatch = String(p.transactionCode || '').match(/^IYZ-(\d+)$/);
      iyzicoPid = String(p.iyzicoPaymentId || (trxMatch ? trxMatch[1] : '')).trim();
      const iyzTxId = String(p.iyzicoTransactionId || '').trim();
      if (iyzicoPid || iyzTxId) {
        try {
          const policyKey = target.cancellationPolicy || 'esnek';
          const isOwnerCancel = this.state.user && Number(target.hostId) === Number(this.state.user.id);
          const ratio = isOwnerCancel ? 1.0 : (policyKey === 'esnek' ? 1.0 : policyKey === 'orta' ? 0.75 : 0.50);
          const refundAmt = Math.round(Number(target.totalPrice || 0) * ratio);
          const refResp = await fetch('/api/iyzico/refund', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              paymentId: iyzicoPid,
              paymentTransactionId: iyzTxId,
              refundAmount: refundAmt,
              fullAmount: Number(target.totalPrice || 0)
            })
          });
          const refData = await refResp.json().catch(() => ({}));
          if (refResp.ok && refData.ok) {
            iyzicoRefundOk = true;
          }
        } catch (_) {}
      }
    }

    await this.updateReservationStatus(reservationId, 'cancelled', reason);
    if (iyzicoRefundOk) {
      this.toast(`🛡️ iyzico Sandbox üzerinde iptal/iade onaylandı (Payment ID: #${iyzicoPid})`, 'success');
    }
  },

  // ============================================================================
  // TÜM İLAN FOTOĞRAFLARI SIRALAMA, DOĞAL ORAN HESAPLAMA & TAM EKRAN LİGHTBOX
  // ============================================================================
  syncDetailGalleryTileRatio(imgEl) {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight) return;
    const tile = imgEl.closest('.gallery-tile');
    const grid = imgEl.closest('.gallery-grid');
    if (!tile || !grid) return;

    const ratio = Math.max(0.45, Math.min(2.6, imgEl.naturalWidth / imgEl.naturalHeight));
    tile.dataset.natRatio = String(ratio);
    tile.style.flex = `${ratio.toFixed(4)} 1 0%`;
    tile.style.aspectRatio = ratio.toFixed(4);

    const tiles = Array.from(grid.querySelectorAll('.gallery-tile'));
    const sumRatio = tiles.reduce((acc, t) => {
      const r = Number(t.dataset.natRatio);
      if (Number.isFinite(r) && r > 0) return acc + r;
      const ar = Number(t.style.aspectRatio);
      return acc + (Number.isFinite(ar) && ar > 0 ? ar : 1.5);
    }, 0);
    const maxRowH = tiles.length === 1 ? 440 : 430;
    const gapTotal = Math.max(0, tiles.length - 1) * 12;
    grid.style.maxWidth = `${Math.round(maxRowH * sumRatio + gapTotal)}px`;
  },

  getOrderedListingPhotos(listing) {
    const raw = (listing && Array.isArray(listing.photos) && listing.photos.length > 0)
      ? listing.photos.filter(p => p && p.url)
      : [{ url: (listing && listing.coverPhoto) || '', caption: (listing && listing.title) || 'Mülk Fotoğrafı', isCover: true }];
    if (!raw.length) return [];
    const coverIdx = raw.findIndex(p => p.isCover);
    if (coverIdx > 0) {
      return [raw[coverIdx], ...raw.slice(0, coverIdx), ...raw.slice(coverIdx + 1)];
    }
    return raw;
  },

  lightboxState: null,

  openListingPhotoLightbox(startIndex = 0, mode = 'slide') {
    const l = this.state.selectedListing;
    if (!l) return;
    const photos = this.getOrderedListingPhotos(l);
    if (!photos.length) return;

    const safeIdx = ((Number(startIndex) || 0) % photos.length + photos.length) % photos.length;
    this.lightboxState = {
      photos,
      index: safeIdx,
      mode: mode === 'grid' ? 'grid' : 'slide',
      listingTitle: l.title || 'Mülk Fotoğrafları'
    };

    if (!this._lightboxKeyHandler) {
      this._lightboxKeyHandler = (e) => {
        if (!this.lightboxState) return;
        if (e.key === 'Escape') this.closeListingPhotoLightbox();
        else if (this.lightboxState.mode === 'slide' && e.key === 'ArrowRight') this.navigateListingPhotoLightbox(1);
        else if (this.lightboxState.mode === 'slide' && e.key === 'ArrowLeft') this.navigateListingPhotoLightbox(-1);
      };
      window.addEventListener('keydown', this._lightboxKeyHandler);
    }

    this.renderListingPhotoLightbox();
  },

  setListingLightboxMode(mode) {
    if (!this.lightboxState) return;
    this.lightboxState.mode = mode === 'grid' ? 'grid' : 'slide';
    this.renderListingPhotoLightbox();
  },

  navigateListingPhotoLightbox(delta) {
    const lb = this.lightboxState;
    if (!lb || !lb.photos.length) return;
    lb.mode = 'slide';
    lb.index = (lb.index + delta + lb.photos.length) % lb.photos.length;
    this.renderListingPhotoLightbox();
  },

  selectListingPhotoLightbox(idx) {
    const lb = this.lightboxState;
    if (!lb || !lb.photos.length) return;
    const n = Number(idx);
    if (!Number.isFinite(n) || n < 0 || n >= lb.photos.length) return;
    lb.index = n;
    lb.mode = 'slide';
    this.renderListingPhotoLightbox();
  },

  closeListingPhotoLightbox() {
    this.lightboxState = null;
    if (this._lightboxKeyHandler) {
      window.removeEventListener('keydown', this._lightboxKeyHandler);
      this._lightboxKeyHandler = null;
    }
    this.closeModal();
  },

  renderListingPhotoLightbox() {
    const lb = this.lightboxState;
    const modal = document.getElementById('modalContainer');
    if (!lb || !modal) return;

    const p = lb.photos[lb.index] || lb.photos[0];
    const total = lb.photos.length;
    const dimText = (p.width && p.height) ? `📐 ${p.width}×${p.height} px` : '';
    const isGrid = lb.mode === 'grid';

    modal.innerHTML = `
      <div class="photo-lightbox-backdrop" onclick="if(event.target===this) app.closeListingPhotoLightbox()">
        <div class="photo-lightbox-top">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <span class="photo-lightbox-counter">${isGrid ? `${total} Fotoğraf` : `${lb.index + 1} / ${total}`}</span>
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.96rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${this.escapeHtml(isGrid ? `${lb.listingTitle} — Tüm Fotoğraflar` : (p.caption || lb.listingTitle))}
              </div>
              <div style="font-size:0.74rem;color:#94a3b8;">
                ${isGrid
                  ? 'Büyütmek için herhangi bir fotoğrafın üzerine tıklayın'
                  : `${this.escapeHtml(lb.listingTitle)}${dimText ? ` • ${dimText}` : ''}${p.isCover ? ' • ★ Vitrin Görseli' : ''}`
                }
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            ${total > 1 ? `
              <button type="button" class="photo-lightbox-mode-btn" onclick="event.stopPropagation(); app.setListingLightboxMode('${isGrid ? 'slide' : 'grid'}')">
                ${isGrid ? '🔍 Slayt Görünümü' : `⊞ Tüm Fotoğraflar (${total})`}
              </button>
            ` : ''}
            <button type="button" class="photo-lightbox-close" onclick="app.closeListingPhotoLightbox()" title="Kapat (ESC)">✕ Kapat</button>
          </div>
        </div>

        ${isGrid ? `
          <div class="photo-lightbox-grid-body" onclick="event.stopPropagation()">
            <div class="photo-lightbox-grid">
              ${lb.photos.map((item, i) => `
                <button type="button" class="photo-lightbox-grid-card" onclick="app.selectListingPhotoLightbox(${i})">
                  <div class="photo-lightbox-grid-img-wrap">
                    <img src="${this.escapeHtml(item.url)}" alt="${this.escapeHtml(item.caption || '')}" loading="lazy" />
                    <span class="photo-lightbox-grid-num">${i + 1} / ${total}</span>
                    ${item.isCover ? `<span class="photo-lightbox-grid-cover">★ Vitrin</span>` : ''}
                  </div>
                  <div class="photo-lightbox-grid-cap">${this.escapeHtml(item.caption || `Fotoğraf ${i + 1}`)}</div>
                </button>
              `).join('')}
            </div>
          </div>
        ` : `
          <div class="photo-lightbox-stage">
            ${total > 1 ? `
              <button type="button" class="photo-lightbox-arrow prev" onclick="event.stopPropagation(); app.navigateListingPhotoLightbox(-1)" aria-label="Önceki fotoğraf">‹</button>
            ` : ''}
            <img src="${this.escapeHtml(p.url)}" alt="${this.escapeHtml(p.caption || lb.listingTitle)}" class="photo-lightbox-main-img" />
            ${total > 1 ? `
              <button type="button" class="photo-lightbox-arrow next" onclick="event.stopPropagation(); app.navigateListingPhotoLightbox(1)" aria-label="Sonraki fotoğraf">›</button>
            ` : ''}
          </div>

          ${total > 1 ? `
            <div class="photo-lightbox-filmstrip">
              ${lb.photos.map((item, i) => `
                <button type="button"
                        class="photo-lightbox-thumb ${i === lb.index ? 'active' : ''}"
                        onclick="event.stopPropagation(); app.selectListingPhotoLightbox(${i})"
                        title="${this.escapeHtml(item.caption || `Fotoğraf ${i + 1}`)}">
                  <img src="${this.escapeHtml(item.url)}" alt="${this.escapeHtml(item.caption || '')}" />
                  <span class="photo-lightbox-thumb-num">${i + 1}</span>
                </button>
              `).join('')}
            </div>
          ` : ''}
        `}
      </div>
    `;
  }
});

