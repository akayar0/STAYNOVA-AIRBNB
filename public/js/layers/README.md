# 🧩 `public/js/layers/` — Ön Yüz Çekirdek Katmanları

**Sorumlu Ekip Üyeleri:** **Ahmet Kayar (AK)** & **Ali Önder Biçer (AB)**

Ön yüz (Frontend) uygulaması 4 temel çekirdek katman üzerine kurulmuştur:

| Katman & Dosya | Açıklama | Sorumlu Ekip Üyesi |
| :--- | :--- | :--- |
| `01-config-layer/constants.js` | Türkiye'nin 81 ili & ilçeleri, dünya destinasyonları, mülk kategorileri ve olanak sabitleri | **Ali Önder Biçer (AB)** |
| `02-state-store-layer/stateStore.js` | Merkezi uygulama durumu (`app.state`), arama/filtre durumu, oturum ve bildirim sayaçları | **Ahmet Kayar (AK)** |
| `03-api-service-layer/apiClientService.js` | JWT Bearer iletişim istemcisi, statik/Vercel algılama ve sekmeler arası veri senkronizasyonu | **Ahmet Kayar (AK)** |
| `04-controller-layer/routerAndLayoutController.js` | SPA yönlendirme, tarayıcı ileri/geri geçmişi (`popstate`), Açık/Karanlık Mod, `Yukarı Çık` butonu ve mobil 3 çizgili hamburger menü | **Ahmet Kayar (AK)** |
