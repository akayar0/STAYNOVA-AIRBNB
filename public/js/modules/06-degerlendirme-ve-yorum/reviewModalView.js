// MODÜL 6: DEĞERLENDİRME VE YORUM MODÜLÜ (Temizlik, Konum, İletişim 1-5 Yıldız Puanlama, Yorum Yazma, Şikayet Bildirme)
Object.assign(app, {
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

  async reportReview(reviewId) {
    try {
      const res = await this.api(`/api/reviews/${reviewId}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Kullanıcı tarafından uygunsuz/spam içerik şüphesiyle bildirildi.' })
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

