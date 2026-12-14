// MODÜL 1: KULLANICI YÖNETİMİ MODÜLÜ (e-Okul Tarzı Ayrı Misafir & Ev Sahibi Giriş/Kayıt, JWT, Profil, RBAC, Şifre/Hesap İşlemleri)
Object.assign(app, {
  switchAuthPortalState(role, mode) {
    if (role) {
      this.state.authPortal.activeRole = role;
      this.state.authPortal.registerRole = role;
    }
    if (mode) {
      this.state.authPortal.mode = mode;
    }
    const cardContainer = document.getElementById('authCardInnerContainer');
    if (cardContainer) {
      cardContainer.innerHTML = this.renderAuthCardInnerHtml();
      const cardEl = cardContainer.firstElementChild;
      if (cardEl) {
        cardEl.classList.remove('view-transition-enter');
        void cardEl.offsetWidth;
        cardEl.classList.add('view-transition-enter');
      }
      return;
    }
    this.renderAll();
  },

  renderAuthCardInnerHtml() {
    const p = this.state.authPortal || { activeRole: 'guest', mode: 'login' };
    const isHost = p.activeRole === 'host';
    const isRegister = p.mode === 'register';
    const regRole = isHost ? 'host' : 'guest';

    return `
      <div class="panel-card" style="padding:0;overflow:hidden;background:rgba(255,255,255,0.98);backdrop-filter:blur(14px);border-radius:24px;border:1px solid rgba(255,255,255,0.7);box-shadow:0 28px 65px rgba(15, 23, 42, 0.32);margin-bottom:0;">

        <!-- Üst Logo & Başlık -->
        <div style="text-align:center;padding:20px 24px 12px;">
          <div style="width:42px;height:42px;border-radius:12px;background:${isHost ? 'var(--slate-900)' : 'var(--brand)'};color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:1.25rem;font-weight:800;margin-bottom:8px;box-shadow:0 6px 16px rgba(255,56,92,0.25);">
            ✦
          </div>
          <h2 style="font-size:1.25rem;font-weight:800;color:var(--slate-900);">
            Oturum açın veya kaydolun
          </h2>
        </div>

        <!-- Rol Seçici Sekmeler: Misafir | Ev Sahibi -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:4px;margin:0 22px 14px;background:var(--slate-100);border-radius:12px;">
          <button type="button" onclick="app.switchAuthPortalState('guest', null)"
                  style="padding:9px 10px;border:none;border-radius:9px;font-weight:800;font-size:0.84rem;cursor:pointer;background:${!isHost ? '#fff' : 'transparent'};color:${!isHost ? 'var(--brand)' : 'var(--slate-600)'};box-shadow:${!isHost ? 'var(--shadow-sm)' : 'none'};">
            👤 Misafir ${isRegister ? 'Kaydı' : 'Girişi'}
          </button>
          <button type="button" onclick="app.switchAuthPortalState('host', null)"
                  style="padding:9px 10px;border:none;border-radius:9px;font-weight:800;font-size:0.84rem;cursor:pointer;background:${isHost ? '#fff' : 'transparent'};color:${isHost ? 'var(--slate-900)' : 'var(--slate-600)'};box-shadow:${isHost ? 'var(--shadow-sm)' : 'none'};">
            🏠 Ev Sahibi ${isRegister ? 'Kaydı' : 'Girişi'}
          </button>
        </div>

        ${!isRegister ? `
          <!-- GİRİŞ FORMU -->
          <div style="padding:4px 24px 18px;">
            ${p.restrictionNotice ? `
              <div style="margin-bottom:14px;padding:12px 14px;border-radius:12px;background:${p.restrictionNotice.type === 'banned' ? '#fff1f2' : '#fffbeb'};border:1.5px solid ${p.restrictionNotice.type === 'banned' ? '#fda4af' : '#fcd34d'};color:${p.restrictionNotice.type === 'banned' ? '#9f1239' : '#92400e'};font-size:0.82rem;line-height:1.45;">
                <div style="font-weight:800;font-size:0.88rem;margin-bottom:4px;">
                  ${p.restrictionNotice.type === 'banned' ? '🚫 Hesabınız Kalıcı Olarak Engellenmiştir' : '⏸️ Hesabınız Askıya Alınmıştır'}
                </div>
                <div>${this.escapeHtml(p.restrictionNotice.message)}</div>
                ${p.restrictionNotice.type === 'banned' ? `
                  <button type="button" class="btn btn-primary btn-sm" style="margin-top:8px;width:100%;" onclick="app.state.authPortal.restrictionNotice=null; app.switchAuthPortalState(null, 'register')">
                    ✨ Yeniden Kayıt Ol Ekranına Geç
                  </button>
                ` : ''}
              </div>
            ` : ''}
            <form onsubmit="event.preventDefault(); app.handleLoginSubmit(this, '${isHost ? 'host' : 'guest'}')">
              <div class="form-group" style="margin-bottom:10px;">
                <label>${isHost ? 'Ev Sahibi E-Posta Adresi' : 'Misafir E-Posta Adresi'}</label>
                <input type="email" name="email" class="form-control" required
                       placeholder="${isHost ? 'evsahibi@staynova.com' : 'misafir@staynova.com'}"
                       value="${isHost ? 'evsahibi@staynova.com' : 'misafir@staynova.com'}" />
              </div>
              <div class="form-group" style="margin-bottom:14px;">
                <label>Şifre</label>
                <input type="password" name="password" class="form-control" required placeholder="••••••" value="123456" />
              </div>
              <button type="submit" class="btn ${isHost ? 'btn-dark' : 'btn-primary'}" style="width:100%;padding:12px;font-size:0.94rem;">
                ${isHost ? '🏠 Ev Sahibi Olarak Giriş Yap' : '👤 Misafir Olarak Giriş Yap'}
              </button>
            </form>

            <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;">
              <span style="color:var(--slate-500);">
                Demo: <code>${isHost ? 'evsahibi@staynova.com' : 'misafir@staynova.com'}</code> / <code>123456</code>
              </span>
              <button type="button" class="btn btn-outline btn-sm" style="padding:4px 9px;font-size:0.74rem;" onclick="app.openForgotPasswordModal()">Şifremi Unuttum</button>
            </div>
          </div>

          <!-- ALT GEÇİŞ BAR: KAYIT OL -->
          <div style="background:var(--slate-50);border-top:1px solid var(--slate-200);padding:14px 24px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.82rem;color:var(--slate-600);font-weight:600;">Henüz hesabınız yok mu?</span>
            <button type="button" class="btn btn-outline btn-sm" style="font-weight:800;color:${isHost ? 'var(--slate-900)' : 'var(--brand)'};border-color:${isHost ? 'var(--slate-300)' : 'var(--brand)'};"
                    onclick="app.switchAuthPortalState(null, 'register')">
              ✨ Yeni Hesap Oluştur (Kayıt Ol)
            </button>
          </div>
        ` : `
          <!-- KAYIT OL FORMU (KOMPAKT) -->
          <div style="padding:4px 24px 18px;box-sizing:border-box;">
            <form onsubmit="event.preventDefault(); app.handleRegisterSubmit(this, '${regRole}')" style="box-sizing:border-box;">
              <div class="form-group" style="margin-bottom:10px;min-width:0;width:100%;box-sizing:border-box;">
                <label>${regRole === 'host' ? 'Ev Sahibi / İşletme Adı' : 'Adınız ve Soyadınız'}</label>
                <input type="text" name="name" class="form-control" style="width:100%;box-sizing:border-box;min-width:0;" required
                       placeholder="${regRole === 'host' ? 'Örn: Kaya Butik Otel / Ahmet Kaya' : 'Örn: Deniz Yılmaz'}" />
              </div>
              <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px;width:100%;box-sizing:border-box;margin-bottom:0;">
                <div class="form-group" style="margin-bottom:10px;min-width:0;width:100%;box-sizing:border-box;">
                  <label>E-Posta Adresi</label>
                  <input type="email" name="email" class="form-control" style="width:100%;box-sizing:border-box;min-width:0;" required placeholder="ornek@eposta.com" />
                </div>
                <div class="form-group" style="margin-bottom:10px;min-width:0;width:100%;box-sizing:border-box;">
                  <label>Telefon</label>
                  <input type="text" name="phone" class="form-control" style="width:100%;box-sizing:border-box;min-width:0;" placeholder="05XX XXX XX XX" />
                </div>
              </div>
              <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px;width:100%;box-sizing:border-box;margin-bottom:0;">
                <div class="form-group" style="margin-bottom:14px;min-width:0;width:100%;box-sizing:border-box;">
                  <label>Şehir</label>
                  <input type="text" name="city" class="form-control" style="width:100%;box-sizing:border-box;min-width:0;" placeholder="Örn: İstanbul, Antalya" />
                </div>
                <div class="form-group" style="margin-bottom:14px;min-width:0;width:100%;box-sizing:border-box;">
                  <label>Şifre (En az 6 krk.)</label>
                  <input type="password" name="password" class="form-control" style="width:100%;box-sizing:border-box;min-width:0;" required minlength="6" placeholder="••••••" />
                </div>
              </div>
              <button type="submit" class="btn ${regRole === 'host' ? 'btn-dark' : 'btn-primary'}" style="width:100%;padding:11px;">
                ${regRole === 'host' ? '🏢 Ev Sahibi Kaydını Tamamla' : '✨ Misafir Hesabımı Oluştur'}
              </button>
            </form>
          </div>

          <!-- ALT GEÇİŞ BAR: GİRİŞ EKRANINA DÖN -->
          <div style="background:var(--slate-50);border-top:1px solid var(--slate-200);padding:14px 24px;display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.82rem;color:var(--slate-600);font-weight:600;">Zaten bir hesabınız var mı?</span>
            <button type="button" class="btn btn-outline btn-sm" style="font-weight:800;"
                    onclick="app.switchAuthPortalState(null, 'login')">
              ← Giriş Yap Ekranına Dön
            </button>
          </div>
        `}
      </div>
    `;
  },

  renderAuthView() {
    const posterCards = [
      { title: 'ANTALYA', img: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'KAPADOKYA', img: 'https://images.unsplash.com/photo-1641128324972-af3212f0f6bd?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'İSTANBUL', img: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'BODRUM', img: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'ALAÇATI', img: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'SAPANCA', img: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'KAŞ', img: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'FETHİYE', img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'AYDER', img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'MARDİN', img: 'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'PARIS', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'MIAMI', img: 'https://images.unsplash.com/photo-1535498730771-e735b998cd64?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'BOZCAADA', img: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'MALATYA', img: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'GÖCEK', img: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'SANTORINI', img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=600&q=75', pos: 'top' },
      { title: 'AMASRA', img: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=600&q=75', pos: 'bottom' },
      { title: 'URLA', img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=75', pos: 'top' }
    ];

    return `
      <div class="auth-page-stage">
        <!-- ARKA PLAN: TAMAMEN SABİT, HAFİF BLURLU VE YARI OPAK SEYAHAT POSTERLERİ KOLAJI -->
        <div class="auth-poster-backdrop">
          <div class="auth-poster-grid">
            ${posterCards.map(c => `
              <div class="auth-poster-card" style="background-image:url('${c.img}');">
                ${c.pos === 'top' ? `<div class="auth-poster-title">${c.title}</div><div class="auth-poster-mark">✦</div>` : `<div class="auth-poster-mark">✦</div><div class="auth-poster-title">${c.title}</div>`}
              </div>
            `).join('')}
          </div>
          <div class="auth-poster-vignette"></div>
        </div>

        <!-- ÖN PLAN: SADECE İÇERİĞİ GÜNCELLENEN KOMPAKT GİRİŞ / KAYIT KARTI -->
        <div id="authCardInnerContainer" class="auth-foreground-card-wrap" style="max-width:480px;width:100%;box-sizing:border-box;">
          ${this.renderAuthCardInnerHtml()}
        </div>
      </div>
    `;
  },

  showAccountRestrictionModal(type, reasonText) {
    const modal = document.getElementById('modalContainer');
    if (!modal) return;
    const isBanned = type === 'banned';
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:480px;text-align:center;padding:28px 24px;">
          <div style="width:62px;height:62px;border-radius:18px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;font-size:2rem;background:${isBanned ? '#fff1f2' : '#fffbeb'};border:1.5px solid ${isBanned ? '#fecdd3' : '#fde68a'};">
            ${isBanned ? '🚫' : '⏸️'}
          </div>
          <h3 style="font-size:1.25rem;font-weight:800;color:${isBanned ? '#be123c' : '#b45309'};margin-bottom:8px;">
            ${isBanned ? 'Hesabınız Engellenmiştir' : 'Hesabınız Askıya Alınmıştır'}
          </h3>
          <div style="background:${isBanned ? '#fff1f2' : '#fffbeb'};border:1px solid ${isBanned ? '#fecdd3' : '#fde68a'};border-radius:12px;padding:14px;margin:12px 0 18px;text-align:left;font-size:0.88rem;color:var(--slate-800);line-height:1.5;">
            <div style="font-weight:700;color:${isBanned ? '#9f1239' : '#92400e'};margin-bottom:4px;">
              ${isBanned ? 'Sistem Yönetimi Kararı:' : 'Askıya Alınma Gerekçesi:'}
            </div>
            <div>${this.escapeHtml(reasonText)}</div>
          </div>
          <p style="font-size:0.82rem;color:var(--slate-500);margin-bottom:18px;">
            ${isBanned
              ? 'Bu hesapla sisteme tekrar giriş yapılamaz. Platformu kullanmaya devam etmek için yeniden kayıt olmanız gerekmektedir.'
              : 'Hesabınız askıda olduğu sürece giriş yapılamaz. İnceleme tamamlandığında hesabınız yönetici tarafından tekrar aktif edilebilir.'}
          </p>
          <div style="display:flex;justify-content:center;gap:10px;">
            <button type="button" class="btn btn-outline" onclick="app.closeModal()">Kapat</button>
            ${isBanned ? `
              <button type="button" class="btn btn-primary" onclick="app.closeModal(); app.state.authPortal.restrictionNotice=null; app.switchAuthPortalState(null, 'register')">
                ✨ Yeniden Kayıt Ol
              </button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  },

  async handleLoginSubmit(form, expectedRole = null) {
    const fd = new FormData(form);
    if (this.state.authPortal) {
      this.state.authPortal.restrictionNotice = null;
    }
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
      this.state.threads = [];
      this.state.activeThreadKey = null;
      this.state.showArchivedThreads = false;
      this.state.reservations = [];
      this.state.hostReservations = [];
      this.state.favorites = [];
      this.state.favoriteIds = [];
      this.state.payments = { guestTransactions: [], hostTransactions: [], allTransactions: [] };
      localStorage.setItem('staynova_jwt', res.token);
      this.toast(res.message || 'Giriş başarılı.', 'success');

      // Giriş yapıldığı anda kullanıcıyı animasyonlu bir şekilde anasayfaya (explore) yönlendir
      if (typeof this.triggerAuthHomeRedirect === 'function') {
        this.triggerAuthHomeRedirect('login', res.user ? res.user.name : '');
      } else {
        this.navigate('explore', null, true);
      }

      // Verileri arka planda güvenle tazele ve görünümü güncelle
      try {
        await this.refreshAllData();
        this.renderAll();
      } catch (refreshErr) {
        console.warn('Veri güncelleme uyarısı:', refreshErr);
      }
    } catch (err) {
      const errData = err.data || {};
      const msg = err.message || 'Giriş yapılamadı.';
      if (errData.suspended || msg.toLowerCase().includes('askıya alınmıştır')) {
        const reason = errData.reason || msg.replace(/^.*Gerekçe:\s*/i, '');
        if (this.state.authPortal) {
          this.state.authPortal.restrictionNotice = {
            type: 'suspended',
            message: `Gerekçe: ${reason}`
          };
        }
        this.switchAuthPortalState(null, 'login');
        this.showAccountRestrictionModal('suspended', reason);
        return;
      }
      if (errData.banned || msg.toLowerCase().includes('kalıcı olarak engellenmiştir')) {
        const banMsg = 'Hesabınız yönetici tarafından kalıcı olarak engellenmiştir. Giriş yapılamaz; lütfen yeniden kayıt olunuz.';
        if (this.state.authPortal) {
          this.state.authPortal.restrictionNotice = {
            type: 'banned',
            message: banMsg
          };
        }
        this.switchAuthPortalState(null, 'login');
        this.showAccountRestrictionModal('banned', banMsg);
        return;
      }
      this.toast(msg, 'error');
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
      this.state.threads = [];
      this.state.activeThreadKey = null;
      this.state.showArchivedThreads = false;
      this.state.reservations = [];
      this.state.hostReservations = [];
      this.state.favorites = [];
      this.state.favoriteIds = [];
      this.state.payments = { guestTransactions: [], hostTransactions: [], allTransactions: [] };
      localStorage.setItem('staynova_jwt', res.token);
      this.toast(res.message || 'Kayıt başarılı.', 'success');

      // Kayıt tamamlandığı anda kullanıcıyı animasyonlu bir şekilde anasayfaya (explore) yönlendir
      if (typeof this.triggerAuthHomeRedirect === 'function') {
        this.triggerAuthHomeRedirect('login', res.user ? res.user.name : '');
      } else {
        this.navigate('explore', null, true);
      }

      // Verileri arka planda güvenle tazele ve görünümü güncelle
      try {
        await this.refreshAllData();
        this.renderAll();
      } catch (refreshErr) {
        console.warn('Veri güncelleme uyarısı:', refreshErr);
      }
    } catch (err) {
      this.toast(err.message || 'Kayıt oluşturulamadı.', 'error');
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
          <h1 style="font-size:1.6rem;font-weight:800;">Kullanıcı Profili</h1>
          <p style="color:var(--slate-500);">Kişisel bilgilerinizi, profil fotoğrafınızı, bildirim/para birimi tercihlerinizi ve hesap işlemlerinizi yönetin.</p>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:24px;align-items:start;">
        <div class="panel-card">
          <h2 style="font-size:1.15rem;font-weight:800;margin-bottom:14px;">📝 Profil Bilgileri ve Tercihler</h2>
          <form onsubmit="event.preventDefault(); app.saveProfileForm(this)">
            <div style="display:flex;align-items:center;gap:18px;margin-bottom:18px;padding:14px;background:var(--slate-50);border:1px solid var(--slate-200);border-radius:14px;">
              <img id="profileAvatarPreviewImg" src="${this.escapeHtml(u.avatar)}" style="width:78px;height:78px;border-radius:50%;object-fit:cover;border:3px solid var(--brand);flex-shrink:0;" />
              <div style="flex:1;">
                <label style="display:block;font-size:0.82rem;font-weight:800;color:var(--slate-800);margin-bottom:6px;">Profil Fotoğrafı</label>
                <input type="hidden" name="avatar" id="profileAvatarHiddenInput" value="${this.escapeHtml(u.avatar)}" />
                <input type="file" id="profileAvatarFileInput" accept="image/*" style="display:none;" onchange="app.onProfileAvatarSelected(this)" />
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('profileAvatarFileInput').click()">
                    📷 Bilgisayardan Resim Yükle
                  </button>
                  <span id="profileAvatarFileName" style="font-size:0.76rem;color:var(--slate-500);font-weight:600;">
                    JPG, PNG veya WEBP seçebilirsiniz
                  </span>
                </div>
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

        <div>
          <div class="panel-card">
            <h3 style="font-size:1.05rem;margin-bottom:12px;">🔑 Şifre Güncelleme</h3>
            <form onsubmit="event.preventDefault(); app.updatePasswordForm(this)">
              <div class="form-group">
                <label>Mevcut Şifre</label>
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

  onProfileAvatarSelected(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.toast('Lütfen geçerli bir resim dosyası seçiniz.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 260;
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);

        const previewImg = document.getElementById('profileAvatarPreviewImg');
        const hiddenInput = document.getElementById('profileAvatarHiddenInput');
        const fileNameLabel = document.getElementById('profileAvatarFileName');
        if (previewImg) previewImg.src = dataUrl;
        if (hiddenInput) hiddenInput.value = dataUrl;
        if (fileNameLabel) {
          fileNameLabel.textContent = `✓ Seçildi: ${file.name}`;
          fileNameLabel.style.color = 'var(--emerald-600)';
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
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
      if (typeof this.triggerAuthHomeRedirect === 'function') {
        this.triggerAuthHomeRedirect('logout');
      } else {
        this.navigate('explore', null, true);
      }
    } catch (err) {
      this.toast(err.message, 'error');
    }
  }
});

