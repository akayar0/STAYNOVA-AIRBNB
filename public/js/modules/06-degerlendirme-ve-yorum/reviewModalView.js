// MODÜL 6: DEĞERLENDİRME VE YORUM MODÜLÜ (7 Kritik Yıldız Başlığı: Temizlik, Konum, İletişim, Doğruluk, Giriş Kolaylığı, Fiyat/Performans, Güvenlik + Otomatik İhtar)
Object.assign(app, {
  REVIEW_CRITERIA_META: [
    { key: 'cleanlinessRating', icon: '✨', label: 'Temizlik' },
    { key: 'locationRating', icon: '📍', label: 'Konum' },
    { key: 'communicationRating', icon: '💬', label: 'İletişim' },
    { key: 'accuracyRating', icon: '✅', label: 'Doğruluk (İlan Uyumu)' },
    { key: 'checkinRating', icon: '🔑', label: 'Giriş Kolaylığı' },
    { key: 'valueRating', icon: '💎', label: 'Fiyat / Performans' },
    { key: 'safetyRating', icon: '🛡️', label: 'Güvenlik' }
  ],

  openReviewModal(reservationId, listingTitle) {
    const modal = document.getElementById('modalContainer');
    modal.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:620px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:10px;">
            <h3 style="margin:0;">⭐ Konaklama Değerlendirmesi ve Puanlama</h3>
            <button type="button" class="btn btn-outline btn-sm" onclick="app.closeModal()">✕ Kapat</button>
          </div>
          <p style="font-size:0.83rem;color:var(--slate-500);margin-bottom:14px;">
            <strong>${this.escapeHtml(listingTitle)}</strong> konaklamanız tamamlandı. Lütfen <strong>7 kritik kriterde</strong> 1–5 arası yıldız puanı verip deneyiminizi paylaşın.
          </p>
          <form onsubmit="event.preventDefault(); app.submitReviewForm(${reservationId}, this)">
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:14px;">
              ${this.REVIEW_CRITERIA_META.map(c => `
                <div class="form-group" style="margin-bottom:0;background:var(--slate-50);border:1px solid var(--slate-200);border-radius:12px;padding:10px 12px;">
                  <label style="font-size:0.8rem;margin-bottom:5px;display:block;">${c.icon} ${c.label}</label>
                  <select name="${c.key}" class="form-control" style="padding:7px 10px;font-size:0.82rem;">
                    <option value="5">5 ★ Mükemmel</option>
                    <option value="4">4 ★ Çok İyi</option>
                    <option value="3">3 ★ Orta</option>
                    <option value="2">2 ★ Geliştirilmeli</option>
                    <option value="1">1 ★ Kötü</option>
                  </select>
                </div>
              `).join('')}
            </div>

            <div class="form-group">
              <label>Deneyiminiz ve Yorumunuz</label>
              <textarea name="comment" rows="3" class="form-control" required placeholder="Odanın temizliği, ilan doğruluğu, giriş süreci, güvenliği ve ev sahibinin ilgisi nasıldı?"></textarea>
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
          accuracyRating: Number(fd.get('accuracyRating')),
          checkinRating: Number(fd.get('checkinRating')),
          valueRating: Number(fd.get('valueRating')),
          safetyRating: Number(fd.get('safetyRating')),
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

  async reportReview(reviewId) {
    try {
      const res = await this.api(`/api/reviews/${reviewId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Kullanıcı tarafından uygunsuz/spam veya düşük kalite şüphesiyle bildirildi.' })
      });
      this.toast(res.message, 'success');
      if (this.state.user && this.state.user.role === 'admin') {
        await this.loadAdminDashboard();
      }
    } catch (err) {
      this.toast(err.message, 'error');
    }
  }
});
