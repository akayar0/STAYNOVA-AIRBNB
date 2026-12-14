// MODÜL 8: FAVORİLER MODÜLÜ (Tek Tıkla Favoriye Ekleme, Favoriden Çıkarma ve İstek Listemi Görüntüleme)
Object.assign(app, {
  async toggleFavorite(listingId) {
    if (!this.state.user) {
      this.toast('Favorilere eklemek için lütfen giriş yapınız.', 'error');
      this.navigate('auth');
      return;
    }
    try {
      const res = await this.api('/api/favorites/toggle', {
        method: 'POST',
        body: JSON.stringify({ listingId })
      });
      this.toast(res.message, 'success');
      await this.loadFavorites();
      this.renderAll();
    } catch (err) {
      this.toast(err.message, 'error');
    }
  },

  renderFavoritesView() {
    const favs = this.state.favorites || [];
    return `
      <div class="favorites-scenic-stage">
        <div class="favorites-scenic-bg"></div>
        <div class="favorites-scenic-veil"></div>

        <div class="favorites-stage-header">
          <div>
            <h1 style="font-size:1.5rem;font-weight:700;margin:0;color:var(--slate-900);">❤️ Favorilerim (${favs.length})</h1>
            <p style="color:var(--slate-600);font-size:0.86rem;margin:2px 0 0 0;">Beğendiğiniz ve daha sonrası için kaydettiğiniz özel konaklama yerleri</p>
          </div>
          <button class="btn btn-outline btn-sm"
                  style="border-radius:999px;padding:7px 16px;backdrop-filter:blur(10px);"
                  onclick="app.navigate('explore')">← Keşfetmeye Dön</button>
        </div>

        <div class="favorites-stage-content">
          ${favs.length === 0 ? `
            <div class="panel-card favorites-empty-card" style="text-align:center;padding:52px 20px;">
              <div style="font-size:2.6rem;margin-bottom:10px;">🤍</div>
              <h3>Henüz favori ilanınız yok</h3>
              <p style="color:var(--slate-500);margin:6px 0 18px;font-size:0.9rem;">Beğendiğiniz ilanların sağ üstündeki kalp ikonuna dokunarak buraya ekleyebilirsiniz.</p>
              <button class="btn btn-primary" onclick="app.navigate('explore')">İlanları Keşfet</button>
            </div>
          ` : `
            <div class="listings-grid">
              ${favs.map(l => this.renderListingCard(l)).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  }
});

