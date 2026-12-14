// MODÜL 3: ARAMA VE FİLTRELEME MODÜLÜ (Küresel Dünya & Türkiye İlleri Popover Menü, Airbnb Tarzı Stepper Misafir Seçici)

const SORT_OPTIONS_META = {
  featured: { label: 'Öne Çıkanlar', icon: '✨' },
  price_asc: { label: 'Fiyat: Düşükten Yükseğe', icon: '📉' },
  price_desc: { label: 'Fiyat: Yüksekten Düşüğe', icon: '📈' },
  rating_desc: { label: 'Puan: En Yüksek Puanlılar', icon: '⭐' }
};

Object.assign(app, {
  openSearchPopover: null, // 'location' | 'guests' | 'sort' | 'dates' | null
  datePickerActiveField: 'checkIn', // 'checkIn' | 'checkOut'
  datePickerViewingDate: null,

  togglePopover(name, event) {
    if (event) event.stopPropagation();
    this.openSearchPopover = this.openSearchPopover === name ? null : name;
    this.syncPopoversDom();
  },

  closeAllPopovers() {
    if (!this.openSearchPopover) return;
    this.openSearchPopover = null;
    this.syncPopoversDom();
  },

  syncPopoversDom() {
    const locMenu = document.getElementById('locationPopoverMenu');
    const guestMenu = document.getElementById('guestsPopoverMenu');
    const sortMenu = document.getElementById('sortPopoverMenu');
    const datesMenu = document.getElementById('datesPopoverMenu');
    const filtersMenu = document.getElementById('filtersPopoverMenu');
    if (locMenu) locMenu.style.display = this.openSearchPopover === 'location' ? 'block' : 'none';
    if (guestMenu) guestMenu.style.display = this.openSearchPopover === 'guests' ? 'block' : 'none';
    if (sortMenu) sortMenu.style.display = this.openSearchPopover === 'sort' ? 'block' : 'none';
    if (datesMenu) datesMenu.style.display = this.openSearchPopover === 'dates' ? 'block' : 'none';
    if (filtersMenu) filtersMenu.style.display = this.openSearchPopover === 'filters' ? 'block' : 'none';
  },

  // Sistemdeki aktif ilanlardan dinamik şehir listesi üretir (Yeni ilan eklendiğinde ili otomatik dahil olur)
  getActiveListingCities() {
    const catalog = (this.state.allListingsCatalog && this.state.allListingsCatalog.length > 0)
      ? this.state.allListingsCatalog
      : (this.state.listings || []);

    const cityMap = new Map();
    catalog.forEach(l => {
      if (!l.city) return;
      const prov = typeof findProvinceObj === 'function' ? findProvinceObj(l.city) : null;
      const displayCity = prov ? prov.city : l.city.trim();
      const country = (prov && prov.country) || (l.address && l.address.includes('Fransa') ? 'Fransa' : l.address && l.address.includes('İtalya') ? 'İtalya' : l.address && l.address.includes('İspanya') ? 'İspanya' : l.address && l.address.includes('Yunanistan') ? 'Yunanistan' : l.address && l.address.includes('Japonya') ? 'Japonya' : l.address && l.address.includes('ABD') ? 'ABD' : l.address && l.address.includes('BAE') ? 'BAE' : l.address && l.address.includes('İngiltere') ? 'İngiltere' : 'Türkiye');
      const key = trLower(displayCity);
      if (!cityMap.has(key)) {
        cityMap.set(key, {
          city: displayCity,
          country: country !== 'Türkiye' ? country : '',
          plate: prov ? prov.plate : '',
          count: 0,
          districts: new Set(),
          neighborhoods: new Set()
        });
      }
      const entry = cityMap.get(key);
      entry.count += 1;
      if (l.district) {
        const distMatch = prov && prov.districts ? prov.districts.find(d => trLower(d) === trLower(l.district)) : null;
        entry.districts.add(distMatch || l.district.trim());
      }
      if (l.neighborhood) {
        entry.neighborhoods.add(l.neighborhood.trim());
      }
    });

    return Array.from(cityMap.values());
  },

  // Arama kutusu için aktif ilanların bulunduğu şehirleri, ilçeleri, küresel dünya şehirlerini ve 81 ili birleştirir
  // Kullanıcının talebi üzerine şehir ve bölgelerin yanında logo/emoji bulunmaz; en popüler yerler en başta listelenir
  buildLocationSuggestions(queryStr = '') {
    const q = trLower(queryStr);
    const items = [];
    const addedKeys = new Set();

    // 1. Tüm Dünya & Türkiye seçeneği
    if (!q) {
      items.push({
        value: '',
        title: 'Tüm Dünya & Türkiye Konaklamaları',
        sub: 'Yayındaki tüm ülke, şehir ve bölgelerdeki ilanları listele',
        badge: 'Tümü',
        isActiveListingLoc: true
      });
    }

    const activeCities = this.getActiveListingCities();
    const activeCityMap = new Map();
    activeCities.forEach(c => {
      activeCityMap.set(trLower(c.city), c);
    });

    // 2. KULLANICI TALEBİ: DÜNYADA VE TÜRKİYE'DE EN POPÜLER YERLER EN BAŞTA LİSTELENİR
    const TOP_POPULAR_DESTINATIONS = [
      { city: 'İstanbul', country: 'Türkiye', sub: 'Galata Kulesi, Beyoğlu, Boğaz Manzaralı Loft' },
      { city: 'Antalya', country: 'Türkiye', sub: 'Kaş, Kalkan, Meis Manzaralı Lüks Taş Villa' },
      { city: 'Muğla', country: 'Türkiye', sub: 'Bodrum, Fethiye, Datça, Marmaris Butik Konaklama' },
      { city: 'Mardin', country: 'Türkiye', sub: 'Artuklu, Mezopotamya Ovası, Tarihi Taş Konak' },
      { city: 'Paris', country: 'Fransa', sub: 'Eyfel Kulesi, Le Marais, Louvre Müzesi' },
      { city: 'Roma', country: 'İtalya', sub: 'Kolezyum, Monti, Antik Tarihi Merkez' },
      { city: 'Tokyo', country: 'Japonya', sub: 'Shinjuku, Shibuya, Fuji Dağı' },
      { city: 'New York', country: 'ABD', sub: 'Manhattan, Central Park, Çatı Rezidans' },
      { city: 'Dubai', country: 'BAE', sub: 'Palm Jumeirah, Özel Plaj & Sonsuzluk Havuzu' },
      { city: 'Londra', country: 'İngiltere', sub: 'Kensington, Hyde Park, Tarihi Townhouse' },
      { city: 'Barselona', country: 'İspanya', sub: 'Sagrada Familia, Eixample, Teras Daire' },
      { city: 'Santorini', country: 'Yunanistan', sub: 'Oia, Kaldera Manzaralı Kaya Villa' },
      { city: 'Nevşehir', country: 'Türkiye', sub: 'Kapadokya, Göreme Balon Manzaralı Kaya Süit' },
      { city: 'İzmir', country: 'Türkiye', sub: 'Alaçatı, Urla Bağ Yolu, Çeşme Taş Konak' },
      { city: 'Bolu', country: 'Türkiye', sub: 'Abant, Yedigöller, Şömineli Dağ Evi' },
      { city: 'Bursa', country: 'Türkiye', sub: 'Uludağ Kayak Merkezi, Kar Şalesi' }
    ];

    TOP_POPULAR_DESTINATIONS.forEach(pop => {
      const cityKey = `city_${trLower(pop.city)}`;
      const activeObj = activeCityMap.get(trLower(pop.city));
      const count = activeObj ? activeObj.count : 0;
      const subText = activeObj && activeObj.districts.size > 0
        ? `${Array.from(activeObj.districts).slice(0, 3).join(', ')} • Yayında ${count} konaklama`
        : pop.sub;

      items.push({
        value: pop.city,
        title: `${pop.city}, ${pop.country}`,
        sub: subText,
        badge: count > 0 ? `Popüler • ${count} İlan` : 'Popüler',
        isActiveListingLoc: count > 0,
        isPopular: true
      });
      addedKeys.add(cityKey);

      // Popüler şehrin aktif ilçeleri varsa onları da hemen popüler listeye dahil et
      if (activeObj) {
        activeObj.districts.forEach(distName => {
          const distKey = `dist_${trLower(pop.city)}_${trLower(distName)}`;
          if (!addedKeys.has(distKey)) {
            addedKeys.add(distKey);
            items.push({
              value: distName,
              title: `${distName}, ${pop.city} (${pop.country})`,
              sub: `${pop.city} / ${distName} popüler bölgesi aktif konaklamalar`,
              badge: 'Popüler Bölge',
              isActiveListingLoc: true,
              isPopular: true
            });
          }
        });
      }
    });

    // 3. Sistemde aktif ilanı bulunan diğer tüm şehirler ve ilçeleri
    activeCities.forEach(c => {
      const cityKey = `city_${trLower(c.city)}`;
      if (!addedKeys.has(cityKey)) {
        const distArr = Array.from(c.districts);
        const neighArr = Array.from(c.neighborhoods);
        const subParts = [...distArr, ...neighArr].filter(Boolean);
        const countrySuffix = c.country ? `, ${c.country}` : '';

        items.push({
          value: c.city,
          title: `${c.city}${countrySuffix}`,
          sub: subParts.length > 0 ? `${subParts.join(', ')} • Yayında ${c.count} konaklama` : `Yayında ${c.count} konaklama`,
          badge: `${c.count} İlan`,
          isActiveListingLoc: true
        });
        addedKeys.add(cityKey);

        // İlanı olan ilçeleri de hızlı seçim olarak ekle
        distArr.forEach(distName => {
          const distKey = `dist_${trLower(c.city)}_${trLower(distName)}`;
          if (!addedKeys.has(distKey)) {
            addedKeys.add(distKey);
            items.push({
              value: distName,
              title: `${distName}, ${c.city}${countrySuffix}`,
              sub: `${c.city} / ${distName} bölgesindeki aktif konaklamalar`,
              badge: 'Aktif İlçe',
              isActiveListingLoc: true
            });
          }
        });
      }
    });

    // 4. Küresel Dünya Şehirleri ve Popüler Bölgeleri
    const globalDestinations = typeof GLOBAL_WORLD_DESTINATIONS !== 'undefined' ? GLOBAL_WORLD_DESTINATIONS : [];
    globalDestinations.forEach(g => {
      const cityKey = `city_${trLower(g.city)}`;
      if (!addedKeys.has(cityKey)) {
        items.push({
          value: g.city,
          title: `${g.city}, ${g.country}`,
          sub: `${g.districts.slice(0, 5).join(', ')}${g.districts.length > 5 ? '...' : ''}`,
          badge: g.country,
          isActiveListingLoc: false
        });
        addedKeys.add(cityKey);
      }

      // Kullanıcı arama kutusuna yazıyorsa küresel bölgeleri de filtreye dahil et
      if (q.length >= 2) {
        g.districts.forEach(d => {
          if (trLower(d).includes(q) || trLower(g.city).includes(q) || trLower(g.country).includes(q)) {
            const dKey = `dist_${trLower(g.city)}_${trLower(d)}`;
            if (!addedKeys.has(dKey)) {
              addedKeys.add(dKey);
              items.push({
                value: d,
                title: `${d}, ${g.city} (${g.country})`,
                sub: `${g.city} / ${g.country} Popüler Bölgesi`,
                badge: 'Bölge',
                isActiveListingLoc: false
              });
            }
          }
        });
      }
    });

    // 5. Türkiye'nin 81 İli ve İlçeleri
    const allProvinces = typeof TURKEY_PROVINCES_DISTRICTS !== 'undefined' ? TURKEY_PROVINCES_DISTRICTS : [];
    allProvinces.forEach(p => {
      const cityKey = `city_${trLower(p.city)}`;
      if (!addedKeys.has(cityKey)) {
        items.push({
          value: p.city,
          title: `${p.city}`,
          sub: `${p.districts.slice(0, 5).join(', ')}${p.districts.length > 5 ? '...' : ''}`,
          badge: `${p.districts.length} İlçe`,
          isActiveListingLoc: false
        });
        addedKeys.add(cityKey);
      }

      // Eğer kullanıcı arama kutusuna bir ilçe adı yazıyorsa eşleşen ilçeleri de listeye ekle
      if (q.length >= 2) {
        p.districts.forEach(d => {
          if (trLower(d).includes(q) || trLower(p.city).includes(q)) {
            const dKey = `dist_${trLower(p.city)}_${trLower(d)}`;
            if (!addedKeys.has(dKey)) {
              addedKeys.add(dKey);
              items.push({
                value: d,
                title: `${d}, ${p.city}`,
                sub: `${p.city} İlçesi`,
                badge: 'İlçe',
                isActiveListingLoc: false
              });
            }
          }
        });
      }
    });

    if (!q) {
      return items;
    }

    return items.filter(item =>
      trLower(item.title).includes(q) ||
      trLower(item.sub).includes(q) ||
      trLower(item.value).includes(q)
    );
  },

  renderLocationSuggestionsHtml(queryStr = '') {
    const filtered = this.buildLocationSuggestions(queryStr);

    if (filtered.length === 0) {
      return `
        <div class="loc-option-item" onmousedown="app.selectLocationSuggestion('${this.escapeHtml(queryStr)}')">
          <div style="flex:1;">
            <div class="loc-option-title">"${this.escapeHtml(queryStr)}" için ara</div>
            <div class="loc-option-sub">Özel konum, bölge veya ilan başlığı araması yap</div>
          </div>
        </div>
      `;
    }

    return filtered.slice(0, 45).map(item => {
      const isAct = trLower(this.state.filters.location || '') === trLower(item.value);
      const badgeBg = item.isActiveListingLoc ? 'var(--brand-soft)' : 'var(--slate-100)';
      const badgeColor = item.isActiveListingLoc ? 'var(--brand)' : 'var(--slate-600)';
      return `
        <div class="loc-option-item ${isAct ? 'active' : ''}" onmousedown="app.selectLocationSuggestion('${item.value}')">
          <div style="flex:1;min-width:0;">
            <div class="loc-option-title">${this.escapeHtml(item.title)}</div>
            <div class="loc-option-sub">${this.escapeHtml(item.sub)}</div>
          </div>
          ${item.badge ? `
            <span style="font-size:0.68rem;font-weight:800;padding:3px 8px;border-radius:999px;background:${badgeBg};color:${badgeColor};white-space:nowrap;margin-left:8px;">
              ${this.escapeHtml(item.badge)}
            </span>
          ` : ''}
        </div>
      `;
    }).join('');
  },

  onLocationInputTyping(inputEl) {
    this.state.filters.location = inputEl.value;
    this.openSearchPopover = 'location';
    const listEl = document.getElementById('locationPopoverList');
    const menuEl = document.getElementById('locationPopoverMenu');
    if (menuEl) menuEl.style.display = 'block';
    if (listEl) listEl.innerHTML = this.renderLocationSuggestionsHtml(inputEl.value);
  },

  selectLocationSuggestion(val) {
    this.state.filters.location = val;
    this.openSearchPopover = null;
    this.renderAll();
  },

  changeGuestCount(type, delta, event) {
    if (event) event.stopPropagation();
    if (type === 'adults') {
      this.state.filters.adults = Math.min(12, Math.max(1, Number(this.state.filters.adults || 2) + delta));
    } else {
      this.state.filters.children = Math.min(8, Math.max(0, Number(this.state.filters.children || 0) + delta));
    }
    this.openSearchPopover = 'guests';
    this.renderAll();
    this.syncPopoversDom();
  },

  async selectSortOption(sortKey, event) {
    if (event) event.stopPropagation();
    this.state.filters.sortBy = sortKey;
    this.openSearchPopover = null;
    await this.loadListings();
    this.renderAll();
  },

  // =========================================================================
  // MODERN TAKVİM & TARİH SEÇİCİ METOTLARI (Airbnb Tarzı Range Datepicker)
  // =========================================================================
  getCurrentMonthStartDate() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  },

  openDatePickerPopover(field = 'checkIn', event) {
    if (event) event.stopPropagation();
    this.datePickerActiveField = field;
    this.openSearchPopover = 'dates';

    const f = this.state.filters;
    if (f.checkIn) {
      const parts = f.checkIn.split('-');
      this.datePickerViewingDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1);
    } else {
      this.datePickerViewingDate = this.getCurrentMonthStartDate();
    }

    this.syncPopoversDom();
    this.syncCalendarDom();
  },

  setDatePickerActiveField(field, event) {
    if (event) event.stopPropagation();
    this.datePickerActiveField = field;
    this.syncCalendarDom();
  },

  changeCalendarMonth(delta, event) {
    if (event) event.stopPropagation();
    const cur = this.datePickerViewingDate || this.getCurrentMonthStartDate();
    this.datePickerViewingDate = new Date(cur.getFullYear(), cur.getMonth() + delta, 1);
    this.syncCalendarDom();
  },

  onCalendarDayClick(dateStr, event) {
    if (event) event.stopPropagation();
    const f = this.state.filters;

    if (this.datePickerActiveField === 'checkIn') {
      f.checkIn = dateStr;
      if (f.checkOut && f.checkOut <= dateStr) {
        f.checkOut = '';
      }
      this.datePickerActiveField = 'checkOut';
      this.syncCalendarDom();
    } else {
      // Çıkış tarihi seçiliyor
      if (!f.checkIn || dateStr <= f.checkIn) {
        f.checkIn = dateStr;
        f.checkOut = '';
        this.datePickerActiveField = 'checkOut';
        this.syncCalendarDom();
      } else {
        f.checkOut = dateStr;
        this.datePickerActiveField = 'checkIn';
        this.syncCalendarDom();
        // Tarih seçimi tamamlandığında takvimi kapat, filtreleme için kullanıcının "Ara" butonuna tıklamasını bekle
        setTimeout(() => {
          this.openSearchPopover = null;
          this.renderAll();
        }, 180);
      }
    }
  },

  clearCheckInDate(event) {
    if (event) event.stopPropagation();
    this.state.filters.checkIn = '';
    this.syncCalendarDom();
    this.renderAll();
  },

  clearCheckOutDate(event) {
    if (event) event.stopPropagation();
    this.state.filters.checkOut = '';
    this.syncCalendarDom();
    this.renderAll();
  },

  clearBothDates(event) {
    if (event) event.stopPropagation();
    this.state.filters.checkIn = '';
    this.state.filters.checkOut = '';
    this.syncCalendarDom();
    this.renderAll();
  },

  confirmDatePicker(event) {
    if (event) event.stopPropagation();
    this.openSearchPopover = null;
    this.renderAll();
  },

  setWeekendDatesShortcut(event) {
    if (event) event.stopPropagation();
    // Bugünden itibaren yaklaşan ilk Cuma -> Pazar hafta sonunu otomatik hesapla
    const now = new Date();
    const daysUntilFriday = (5 - now.getDay() + 7) % 7;
    const friday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilFriday);
    const sunday = new Date(friday.getFullYear(), friday.getMonth(), friday.getDate() + 2);
    const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    this.state.filters.checkIn = fmt(friday);
    this.state.filters.checkOut = fmt(sunday);
    this.datePickerViewingDate = new Date(friday.getFullYear(), friday.getMonth(), 1);
    this.syncCalendarDom();
    setTimeout(() => {
      this.openSearchPopover = null;
      this.renderAll();
    }, 180);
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

  calculateNights(inStr, outStr) {
    if (!inStr || !outStr) return 0;
    try {
      const d1 = new Date(inStr);
      const d2 = new Date(outStr);
      const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    } catch (_) {
      return 0;
    }
  },

  syncCalendarDom() {
    const datesMenu = document.getElementById('datesPopoverMenu');
    if (datesMenu) {
      datesMenu.innerHTML = this.renderDatePickerHtml();
    }
    const inDisplay = document.getElementById('checkInDisplayText');
    const outDisplay = document.getElementById('checkOutDisplayText');
    const f = this.state.filters;
    if (inDisplay) {
      inDisplay.textContent = f.checkIn ? this.formatDisplayDate(f.checkIn) : 'Tarih ekleyin';
      inDisplay.className = f.checkIn ? 'date-val-filled' : 'date-val-empty';
    }
    if (outDisplay) {
      outDisplay.textContent = f.checkOut ? this.formatDisplayDate(f.checkOut) : 'Tarih ekleyin';
      outDisplay.className = f.checkOut ? 'date-val-filled' : 'date-val-empty';
    }
  },

  renderDatePickerHtml() {
    const f = this.state.filters;
    const viewDate = this.datePickerViewingDate || this.getCurrentMonthStartDate();
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth(); // 0-11
    const MONTHS_TR = [
      'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
      'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ];
    const monthTitle = `${MONTHS_TR[month]} ${year}`;

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();

    let startDayOfWeek = firstDay.getDay(); // 0: Sun, 1: Mon
    startDayOfWeek = startDayOfWeek === 0 ? 7 : startDayOfWeek;

    const days = [];
    for (let i = 1; i < startDayOfWeek; i++) {
      days.push({ empty: true });
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    for (let day = 1; day <= totalDays; day++) {
      const mStr = String(month + 1).padStart(2, '0');
      const dStr = String(day).padStart(2, '0');
      const dateStr = `${year}-${mStr}-${dStr}`;
      const isPast = dateStr < todayStr;
      const isStart = f.checkIn === dateStr;
      const isEnd = f.checkOut === dateStr;
      const inRange = Boolean(f.checkIn && f.checkOut && dateStr > f.checkIn && dateStr < f.checkOut);

      days.push({
        empty: false,
        day,
        dateStr,
        isPast,
        isStart,
        isEnd,
        inRange
      });
    }

    const nights = this.calculateNights(f.checkIn, f.checkOut);

    return `
      <!-- Üst Sekmeler / Aktif Adım -->
      <div class="cal-step-tabs">
        <button type="button" class="date-step-tab ${this.datePickerActiveField === 'checkIn' ? 'active' : ''}"
                onclick="app.setDatePickerActiveField('checkIn', event)">
          <span>Giriş Tarihi</span>
          <strong>${f.checkIn ? this.formatDisplayDate(f.checkIn, true) : 'Tarih Seç'}</strong>
        </button>
        <span style="color:var(--slate-400);font-size:0.85rem;user-select:none;">→</span>
        <button type="button" class="date-step-tab ${this.datePickerActiveField === 'checkOut' ? 'active' : ''}"
                onclick="app.setDatePickerActiveField('checkOut', event)">
          <span>Çıkış Tarihi</span>
          <strong>${f.checkOut ? this.formatDisplayDate(f.checkOut, true) : 'Tarih Seç'}</strong>
        </button>
        ${nights > 0 ? `<span class="nights-pill">${nights} Gece</span>` : ''}
      </div>

      <!-- Ay Başlığı ve Navigasyon -->
      <div class="cal-month-header">
        <button type="button" class="cal-nav-btn" onclick="app.changeCalendarMonth(-1, event)" title="Önceki Ay">‹</button>
        <div style="font-weight:800;font-size:0.95rem;color:var(--slate-900);">
          ${monthTitle}
        </div>
        <button type="button" class="cal-nav-btn" onclick="app.changeCalendarMonth(1, event)" title="Sonraki Ay">›</button>
      </div>

      <!-- Gün Başlıkları -->
      <div class="cal-weekdays-grid">
        <span>Pzt</span><span>Sal</span><span>Çar</span><span>Per</span><span>Cum</span><span>Cmt</span><span>Paz</span>
      </div>

      <!-- Günler Grid -->
      <div class="custom-calendar-grid">
        ${days.map(d => {
          if (d.empty) {
            return `<div class="popover-cal-day empty"></div>`;
          }
          let cls = 'popover-cal-day';
          if (d.isPast) cls += ' is-past';
          if (d.isStart) cls += ' range-start';
          if (d.isEnd) cls += ' range-end';
          if (d.inRange) cls += ' in-range';
          return `
            <div class="${cls}"
                 ${d.isPast ? '' : `onclick="app.onCalendarDayClick('${d.dateStr}', event)"`}
                 title="${d.dateStr}">
              ${d.day}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Hızlı Seçim ve Alt Butonlar -->
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:12px;border-top:1px solid var(--slate-100);flex-wrap:wrap;gap:8px;">
        <button type="button" class="quick-cal-btn" onclick="app.setWeekendDatesShortcut(event)">
          ⚡ Bu Hafta Sonu
        </button>
        <div style="display:flex;gap:10px;align-items:center;">
          ${(f.checkIn || f.checkOut) ? `
            <button type="button" class="btn btn-link btn-sm" onclick="app.clearBothDates(event)" style="color:var(--slate-500);text-decoration:none;font-size:0.78rem;font-weight:600;padding:0;">
              Temizle
            </button>
          ` : ''}
          <button type="button" class="btn btn-primary btn-sm" onclick="app.confirmDatePicker(event)" style="padding:6px 16px;font-size:0.82rem;font-weight:700;">
            ✓ Tamam
          </button>
        </div>
      </div>
    `;
  },

  renderExploreView() {
    const f = this.state.filters;
    const popularCities = ['Tümü', 'İstanbul', 'Antalya', 'Muğla', 'Mardin', 'Paris', 'Roma', 'Tokyo', 'New York', 'Dubai'];
    const currentSortMeta = SORT_OPTIONS_META[f.sortBy] || SORT_OPTIONS_META.featured;
    const activeFilterCount = (f.amenities ? f.amenities.length : 0) + (f.maxPrice < 15000 ? 1 : 0);
    const totalGuests = Number(f.adults || 2) + Number(f.children || 0);

    return `
      <section class="search-hero" onclick="app.closeAllPopovers()">
        <div class="search-hero-header" style="margin-bottom:18px;">
          <h1 style="font-size:1.65rem;font-weight:700;letter-spacing:-0.025em;margin:0;">Dünyanın ve Türkiye'nin Seçkin Otel, Villa ve Konaklamaları</h1>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${popularCities.map(city => {
              const val = city === 'Tümü' ? '' : city;
              const isAct = trLower(f.location) === trLower(val);
              return `<button class="btn btn-sm" style="background:${isAct ? 'var(--brand)' : 'rgba(255,255,255,0.12)'};color:#fff;padding:5px 13px;border-radius:999px;font-weight:600;font-size:0.8rem;" onclick="event.stopPropagation(); app.QuickCityFilter('${this.escapeHtml(val)}')">${this.escapeHtml(city)}</button>`;
            }).join('')}
          </div>
        </div>

        <div class="search-bar-grid">
          <!-- 1. KONUM -->
          <div class="search-field" onclick="event.stopPropagation()">
            <label>Yer</label>
            <div style="display:flex;align-items:center;gap:6px;">
              <input
                type="text"
                id="filterLocationInput"
                autocomplete="off"
                placeholder="Gidilecek yerleri arayın"
                value="${this.escapeHtml(f.location)}"
                onfocus="app.openSearchPopover='location'; app.syncPopoversDom()"
                oninput="app.onLocationInputTyping(this)"
                onkeydown="if(event.key==='Enter'){ app.openSearchPopover=null; app.applyFilters(); }"
              />
              ${f.location ? `
                <button type="button" onclick="app.selectLocationSuggestion('')" title="Konumu Temizle"
                        style="border:none;background:var(--slate-100);color:var(--slate-600);width:22px;height:22px;border-radius:50%;cursor:pointer;font-size:0.72rem;font-weight:800;flex-shrink:0;">✕</button>
              ` : `
                <span class="custom-popover-chevron" onclick="app.togglePopover('location', event)">▾</span>
              `}
            </div>

            <div id="locationPopoverMenu" class="custom-popover-menu" style="display:${this.openSearchPopover === 'location' ? 'block' : 'none'};width:390px;">
              <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px 8px;border-bottom:1px solid var(--slate-100);margin-bottom:6px;">
                <span style="font-size:0.72rem;font-weight:700;color:var(--slate-500);text-transform:uppercase;letter-spacing:0.04em;">Popüler Rotalar</span>
                <span style="font-size:0.72rem;color:var(--brand);font-weight:600;">Seç</span>
              </div>
              <div id="locationPopoverList" class="loc-popover-list">
                ${this.renderLocationSuggestionsHtml(f.location)}
              </div>
            </div>
          </div>

          <!-- 2. GİRİŞ TARİHİ -->
          <div class="search-field date-search-field" onclick="app.openDatePickerPopover('checkIn', event)">
            <label>Giriş</label>
            <div class="custom-popover-trigger">
              <span id="checkInDisplayText" class="${f.checkIn ? 'date-val-filled' : 'date-val-empty'}">
                ${f.checkIn ? this.formatDisplayDate(f.checkIn) : 'Tarih ekleyin'}
              </span>
              ${f.checkIn ? `
                <span class="custom-date-clear-btn" onclick="app.clearCheckInDate(event)" title="Temizle">✕</span>
              ` : `
                <span class="custom-popover-chevron">▾</span>
              `}
            </div>

            <div id="datesPopoverMenu" class="custom-popover-menu custom-calendar-popover"
                 onclick="event.stopPropagation()"
                 style="display:${this.openSearchPopover === 'dates' ? 'block' : 'none'};">
              ${this.renderDatePickerHtml()}
            </div>
          </div>

          <!-- 3. ÇIKIŞ TARİHİ -->
          <div class="search-field date-search-field" onclick="app.openDatePickerPopover('checkOut', event)">
            <label>Çıkış</label>
            <div class="custom-popover-trigger">
              <span id="checkOutDisplayText" class="${f.checkOut ? 'date-val-filled' : 'date-val-empty'}">
                ${f.checkOut ? this.formatDisplayDate(f.checkOut) : 'Tarih ekleyin'}
              </span>
              ${f.checkOut ? `
                <span class="custom-date-clear-btn" onclick="app.clearCheckOutDate(event)" title="Temizle">✕</span>
              ` : `
                <span class="custom-popover-chevron">▾</span>
              `}
            </div>
          </div>

          <!-- 4. MİSAFİRLER -->
          <div class="search-field" onclick="event.stopPropagation()">
            <label>Kişiler</label>
            <div class="custom-popover-trigger" onclick="app.togglePopover('guests', event)">
              <span>${totalGuests} Misafir</span>
              <span class="custom-popover-chevron">▾</span>
            </div>

            <div id="guestsPopoverMenu" class="custom-popover-menu" style="display:${this.openSearchPopover === 'guests' ? 'block' : 'none'};right:0;left:auto;min-width:290px;">
              <div class="guest-stepper-row">
                <div>
                  <div style="font-size:0.88rem;font-weight:700;color:var(--slate-900);">Yetişkinler</div>
                  <div style="font-size:0.74rem;color:var(--slate-500);">13+ yaş</div>
                </div>
                <div class="stepper-controls">
                  <button type="button" class="stepper-btn" ${f.adults <= 1 ? 'disabled' : ''} onclick="app.changeGuestCount('adults', -1, event)">−</button>
                  <span class="stepper-value">${f.adults}</span>
                  <button type="button" class="stepper-btn" ${f.adults >= 12 ? 'disabled' : ''} onclick="app.changeGuestCount('adults', 1, event)">+</button>
                </div>
              </div>

              <div class="guest-stepper-row">
                <div>
                  <div style="font-size:0.88rem;font-weight:700;color:var(--slate-900);">Çocuklar</div>
                  <div style="font-size:0.74rem;color:var(--slate-500);">2–12 yaş</div>
                </div>
                <div class="stepper-controls">
                  <button type="button" class="stepper-btn" ${f.children <= 0 ? 'disabled' : ''} onclick="app.changeGuestCount('children', -1, event)">−</button>
                  <span class="stepper-value">${f.children}</span>
                  <button type="button" class="stepper-btn" ${f.children >= 8 ? 'disabled' : ''} onclick="app.changeGuestCount('children', 1, event)">+</button>
                </div>
              </div>

              <div style="display:flex;justify-content:flex-end;padding-top:10px;margin-top:4px;border-top:1px solid var(--slate-100);">
                <button type="button" class="btn btn-primary btn-sm" onclick="app.closeAllPopovers()">Tamam</button>
              </div>
            </div>
          </div>

          <div style="display:flex;gap:6px;padding:0 6px;">
            <button class="btn btn-primary" onclick="app.applyFilters()">🔍 Ara</button>
            ${(f.location || f.checkIn || f.checkOut || activeFilterCount > 0 || f.propertyType !== 'all') ? `
              <button class="btn btn-outline btn-sm" onclick="app.resetFilters()" title="Sıfırla">↺</button>
            ` : ''}
          </div>
        </div>
      </section>

      <!-- SADELEŞTİRİLMİŞ KATEGORİ & FİLTRE ÇUBUĞU -->
      <section class="filters-toolbar" onclick="app.closeAllPopovers()" style="padding:14px 18px;margin-bottom:20px;">
        <!-- ÜST SATIR: KATEGORİ SEKMELERİ (EMOJİSİZ SADE GÖRÜNÜM) -->
        <div class="category-pills" style="padding-bottom:12px;border-bottom:1px solid var(--slate-200);margin-bottom:12px;">
          ${Object.entries(PROPERTY_TYPE_META).map(([key, meta]) => `
            <button class="cat-pill ${f.propertyType === key ? 'active' : ''}" onclick="app.setPropertyTypeFilter('${key}')">
              <span>${meta.label}</span>
            </button>
          `).join('')}
        </div>

        <!-- ALT SATIR: FİLTRELER, SIRALAMA VE HARİTA -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <!-- TEK BUTONDA BİRLEŞTİRİLMİŞ FİLTRELER POPOVER MENÜSÜ -->
            <div style="position:relative;" onclick="event.stopPropagation()">
              <button type="button" class="cat-pill ${activeFilterCount > 0 ? 'active' : ''}"
                      style="${activeFilterCount > 0 ? '' : 'background:#fff;border-color:var(--slate-300);color:var(--slate-800);'}"
                      onclick="app.togglePopover('filters', event)">
                <span>Filtreler</span>
                ${activeFilterCount > 0 ? `
                  <span style="background:${f.propertyType ? '#fff' : 'var(--brand)'};color:${activeFilterCount > 0 ? 'var(--brand)' : '#fff'};font-size:0.7rem;font-weight:800;width:19px;height:19px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;">${activeFilterCount}</span>
                ` : ''}
              </button>

              <div id="filtersPopoverMenu" class="custom-popover-menu"
                   style="display:${this.openSearchPopover === 'filters' ? 'block' : 'none'};left:0;right:auto;width:360px;padding:18px;z-index:120;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--slate-100);">
                  <strong style="font-size:0.95rem;color:var(--slate-900);">Konaklama Filtreleri</strong>
                  ${activeFilterCount > 0 ? `
                    <button type="button" onclick="app.resetExtraFilters(event)" style="border:none;background:none;color:var(--brand);font-size:0.78rem;font-weight:700;cursor:pointer;">Temizle</button>
                  ` : ''}
                </div>

                <!-- Maksimum Fiyat -->
                <div style="margin-bottom:18px;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:0.84rem;">
                    <span style="font-weight:600;color:var(--slate-700);">Maksimum Gecelik Fiyat</span>
                    <strong id="maxPriceDisplayVal" style="color:var(--brand);font-size:0.92rem;">${this.formatPrice(f.maxPrice)}</strong>
                  </div>
                  <input type="range"
                         class="modern-range-slider"
                         id="maxPriceRangeInput"
                         min="1000"
                         max="15000"
                         step="250"
                         value="${f.maxPrice}"
                         style="width:100%;--range-pct: ${Math.round(((f.maxPrice - 1000) / (15000 - 1000)) * 100)}%;"
                         oninput="app.previewMaxPriceSlider(this.value, this)"
                         onchange="app.updateMaxPriceSlider(this.value, this)" />
                </div>

                <!-- Olanaklar -->
                <div style="margin-bottom:16px;">
                  <div style="font-size:0.84rem;font-weight:600;color:var(--slate-700);margin-bottom:10px;">Olanaklar</div>
                  <div style="display:flex;flex-wrap:wrap;gap:7px;">
                    ${Object.entries(AMENITY_META).slice(0, 10).map(([key, meta]) => {
                      const selected = f.amenities.includes(key);
                      return `
                        <span class="amenity-chip-check ${selected ? 'selected' : ''}" onclick="app.toggleAmenityFilter('${key}')">
                          ${meta.label}
                        </span>
                      `;
                    }).join('')}
                  </div>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid var(--slate-100);">
                  <span style="font-size:0.78rem;color:var(--slate-500);font-weight:600;">${this.state.listings.length} konaklama</span>
                  <button type="button" class="btn btn-primary btn-sm" onclick="app.closeAllPopovers()">Sonuçları Göster</button>
                </div>
              </div>
            </div>

            <!-- SIRALAMA MENÜSÜ -->
            <div style="position:relative;" onclick="event.stopPropagation()">
              <button type="button" class="cat-pill" style="background:#fff;border-color:var(--slate-300);font-weight:600;" onclick="app.togglePopover('sort', event)">
                <span>${currentSortMeta.label}</span>
                <span style="font-size:0.7rem;color:var(--slate-400);margin-left:2px;">▾</span>
              </button>

              <div id="sortPopoverMenu" class="custom-popover-menu" style="display:${this.openSearchPopover === 'sort' ? 'block' : 'none'};left:0;right:auto;min-width:210px;padding:8px;">
                ${Object.entries(SORT_OPTIONS_META).map(([sKey, sMeta]) => `
                  <div class="loc-option-item ${f.sortBy === sKey ? 'active' : ''}" onclick="app.selectSortOption('${sKey}', event)" style="padding:8px 10px;">
                    <span style="font-size:0.84rem;font-weight:600;color:var(--slate-800);">${sMeta.label}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <button type="button" class="cat-pill ${f.showMap ? 'active' : ''}" style="${f.showMap ? '' : 'background:#fff;border-color:var(--slate-300);'}" onclick="app.toggleMapView()">
              <span>Harita</span>
            </button>
          </div>

          <div style="font-size:0.8rem;color:var(--slate-500);font-weight:600;">
            <strong>${this.state.listings.length}</strong> konaklama
          </div>
        </div>
      </section>

      ${f.showMap ? this.renderGeographicMapSection() : ''}

      ${this.state.listings.length === 0 ? `
        <div class="panel-card" style="text-align:center;padding:48px 24px;">
          <div style="font-size:2.4rem;margin-bottom:10px;">🔍</div>
          <h3>Uygun konaklama bulunamadı</h3>
          <p style="color:var(--slate-500);margin:6px 0 18px;font-size:0.9rem;">Filtreleri temizleyerek tüm ilanları tekrar görebilirsiniz.</p>
          <button class="btn btn-primary" onclick="app.resetFilters()">Filtreleri Temizle</button>
        </div>
      ` : `
        <div class="listings-grid" onclick="app.closeAllPopovers()">
          ${this.state.listings.map(l => this.renderListingCard(l)).join('')}
        </div>
      `}
    `;
  },

  renderGeographicMapSection() {
    return `
      <div class="panel-card" style="margin-bottom:24px;background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:1rem;margin:0;">🗺️ Konum Haritası (${this.state.listings.length} Konaklama)</h3>
          <button class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.2);background:transparent;" onclick="app.toggleMapView()">Kapat ✕</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;">
          ${this.state.listings.map(l => `
            <div onclick="app.navigate('listing-detail', ${l.id})" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);border-radius:12px;padding:10px;cursor:pointer;display:flex;gap:10px;align-items:center;">
              <img src="${this.escapeHtml(l.coverPhoto)}" style="width:52px;height:52px;border-radius:10px;object-fit:cover;" />
              <div style="overflow:hidden;">
                <div style="font-size:0.74rem;color:#fda4af;font-weight:600;">📍 ${this.escapeHtml(l.district)}, ${this.escapeHtml(l.city)}</div>
                <div style="font-size:0.84rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${this.escapeHtml(l.title)}</div>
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
    const discInfo = (this.getListingDiscountInfo ? this.getListingDiscountInfo(l) : (typeof app !== 'undefined' && app.getListingDiscountInfo ? app.getListingDiscountInfo(l) : { hasDiscount: false })) || { hasDiscount: false };

    return `
      <article class="listing-card" onclick="app.navigate('listing-detail', ${l.id})" style="cursor:pointer;">
        <div class="listing-media">
          <img src="${this.escapeHtml(l.coverPhoto)}" alt="${this.escapeHtml(l.title)}" loading="lazy" />
          <span class="card-type-badge">${typeMeta.icon} ${this.escapeHtml(l.categoryLabel)}</span>
          <button class="fav-heart-btn ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); app.toggleFavorite(${l.id})" title="${isFav ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}">
            ${isFav ? '❤️' : '🤍'}
          </button>
          ${discInfo.hasDiscount ? `
            <div class="card-discount-badge" style="position:absolute;bottom:10px;left:10px;background:rgba(185,28,28,0.92);backdrop-filter:blur(6px);color:#fff;font-size:0.74rem;font-weight:700;padding:4px 9px;border-radius:6px;display:inline-flex;align-items:center;gap:4px;box-shadow:0 4px 12px rgba(0,0,0,0.22);z-index:2;">
              <span>📉 ${this.formatPrice(discInfo.diffPrice)} düştü</span>
            </div>
          ` : ''}
        </div>

        <div class="listing-body" style="padding:14px 16px 16px;gap:4px;">
          <div class="listing-loc-rating" style="margin-bottom:2px;">
            <span style="font-size:0.92rem;font-weight:700;color:var(--slate-900);">${this.escapeHtml(l.district)}, ${this.escapeHtml(l.city)}</span>
            <span class="rating-pill" style="font-size:0.84rem;">★ ${l.rating > 0 ? l.rating.toFixed(1) : 'Yeni'}</span>
          </div>

          <h3 class="listing-title" style="font-size:0.88rem;font-weight:400;color:var(--slate-500);margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            ${this.escapeHtml(l.title)}
          </h3>

          <div style="font-size:0.78rem;color:var(--slate-400);margin-top:1px;">
            ${l.bedrooms} oda · ${l.beds} yatak · Maks. ${l.maxGuests || (l.maxAdults + l.maxChildren)} misafir
          </div>

          <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(226,232,240,0.6);display:flex;align-items:baseline;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <div class="price-block">
              ${discInfo.hasDiscount ? `
                <div style="display:flex;align-items:baseline;gap:6px;">
                  <span style="text-decoration:line-through;color:var(--slate-400);font-size:0.84rem;">${this.formatPrice(discInfo.basePrice)}</span>
                  <strong style="color:var(--brand);font-size:1.05rem;font-weight:700;">${this.formatPrice(discInfo.discountPrice)}</strong>
                  <span style="font-size:0.8rem;color:var(--slate-500);">/ gece</span>
                </div>
              ` : `
                <strong style="font-size:1.05rem;font-weight:700;color:var(--slate-900);">${this.formatPrice(l.basePrice)}</strong>
                <span style="font-size:0.8rem;color:var(--slate-500);">/ gece</span>
              `}
            </div>
            ${discInfo.hasDiscount && discInfo.selectedLabel ? `
              <span style="font-size:0.7rem;color:var(--brand);background:var(--brand-soft);padding:2px 7px;border-radius:999px;font-weight:600;">
                ${this.escapeHtml(discInfo.selectedLabel)}
              </span>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  },

  QuickCityFilter(city) {
    this.state.filters.location = city;
    this.openSearchPopover = null;
    this.renderAll();
  },

  async setPropertyTypeFilter(type) {
    this.state.filters.propertyType = type;
    await this.loadListings();
    this.renderAll();
  },

  async toggleAmenityFilter(key) {
    const arr = this.state.filters.amenities;
    const idx = arr.indexOf(key);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(key);
    this.openSearchPopover = 'filters';
    await this.loadListings();
    this.renderAll();
    this.syncPopoversDom();
  },

  previewMaxPriceSlider(val, inputEl) {
    const displayEl = document.getElementById('maxPriceDisplayVal');
    if (displayEl) displayEl.innerText = this.formatPrice(Number(val));
    if (inputEl) {
      const pct = Math.round(((Number(val) - 1000) / (15000 - 1000)) * 100);
      inputEl.style.setProperty('--range-pct', `${pct}%`);
    }
  },

  async updateMaxPriceSlider(val, inputEl) {
    this.state.filters.maxPrice = Number(val);
    this.previewMaxPriceSlider(val, inputEl);
    this.openSearchPopover = 'filters';
    await this.loadListings();
    this.renderAll();
    this.syncPopoversDom();
  },

  async resetExtraFilters(event) {
    if (event) event.stopPropagation();
    this.state.filters.maxPrice = 15000;
    this.state.filters.amenities = [];
    this.openSearchPopover = 'filters';
    await this.loadListings();
    this.renderAll();
    this.syncPopoversDom();
  },

  toggleMapView() {
    this.state.filters.showMap = !this.state.filters.showMap;
    this.renderAll();
  },

  async applyFilters() {
    this.openSearchPopover = null;
    const f = this.state.filters;
    this.state.appliedSearchBar = {
      location: (f.location || '').trim(),
      checkIn: f.checkIn || '',
      checkOut: f.checkOut || '',
      adults: Number(f.adults || 2),
      children: Number(f.children || 0)
    };
    await this.loadListings();
    this.renderAll();
  },

  async resetFilters() {
    this.openSearchPopover = null;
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
    this.state.appliedSearchBar = {
      location: '',
      checkIn: '',
      checkOut: '',
      adults: 2,
      children: 0
    };
    await this.loadListings();
    this.renderAll();
  }
});

// Sayfa dışına tıklandığında açık popover menülerini kapat
window.addEventListener('click', () => {
  if (typeof app !== 'undefined') {
    if (app.openSearchPopover) app.closeAllPopovers();
    if (app.wizardOpenPopover) app.closeWizardPopovers();
  }
});
