# 🎨 `public/` — Ön Yüz Uygulaması (Vercel Canlı Yayın Dizini)

**Sorumlu Ekip Üyeleri:** **Ahmet Kayar (AK)** & **Ali Önder Biçer (AB)**

Bu klasör hem yerel `node server.js` sunucusu hem de **Vercel** canlı yayını (`vercel.json` → `"outputDirectory": "public"`) tarafından servis edilen tüm HTML, CSS ve JavaScript dosyalarını içerir.

## 📁 Klasör ve Dosya Sorumluluk Dağılımı

| Dosya / Klasör | Açıklama | Sorumlu Ekip Üyesi |
| :--- | :--- | :--- |
| `index.html` | Ana uygulama giriş sayfası (Misafir & Ev Sahibi SPA arayüzü) | **Ahmet Kayar (AK)** |
| `admin.html` | İzole Gizli Yönetici Portalı (`/yonetim-paneli`) | **Ali Önder Biçer (AB)** |
| `favicon.svg` | StayNova tarayıcı sekme logosu | **Ahmet Kayar (AK)** |
| [`css/`](css/README.md) | Modüler CSS tasarım sistemi (Açık/Karanlık Mod, Glassmorphism, Mobil Responsive) | **Ahmet Kayar (AK)** |
| [`js/layers/`](js/layers/README.md) | Ön yüz çekirdek katmanları (Config, State Store, API Client, Router & Layout) | **Ahmet Kayar (AK)** & **Ali Önder Biçer (AB)** |
| [`js/modules/`](js/modules/README.md) | 9 iş modülünün ön yüz görünüm (View) dosyaları | **Ahmet Kayar (AK)** & **Ali Önder Biçer (AB)** |
| `js/fallback-engine.js` & `js/sampleListingsData.js` | Vercel / statik yayınlarda tüm API uçlarını tarayıcıda çalıştıran yedek motor ve 58 ilanlık veri seti | **Ahmet Kayar (AK)** |
