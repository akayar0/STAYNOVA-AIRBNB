# 🏨 OTEL VE AIRBNB REZERVASYON TAKİP SİSTEMİ (StayNova)
## 4 Kişilik Ekip — Full-Stack Katmanlı Mimari, 4 Haftalık Sprint Rehberi ve Canlı Yayın Dokümantasyonu

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fakayar0%2FSTAYNOVA-AIRBNB)

### 🌐 Canlı Yayın (Vercel) ve Demo Hesaplar
* **Canlı Ana Uygulama (Vercel):** [https://staynova-airbnb.vercel.app](https://staynova-airbnb.vercel.app)
* **Canlı Gizli Yönetici Portalı (Admin):** [https://staynova-airbnb.vercel.app/yonetim-paneli](https://staynova-airbnb.vercel.app/yonetim-paneli)
* **GitHub Deposu:** [https://github.com/akayar0/STAYNOVA-AIRBNB](https://github.com/akayar0/STAYNOVA-AIRBNB)

| Demo Rol | E-Posta | Şifre | Giriş Noktası |
| :--- | :--- | :--- | :--- |
| **Misafir (Guest)** | `misafir@staynova.com` | `123456` | Ana Site → Misafir Girişi |
| **Ev Sahibi (Host)** | `evsahibi@staynova.com` | `123456` | Ana Site → Ev Sahibi Girişi |
| **Sistem Yöneticisi (Admin)** | `admin@staynova.com` | `123456` | `/yonetim-paneli` |

Bu `README.md` dokümanı; **4 kişilik proje ekibinin (`Ahmet Kayra Altıparmak`, `Ahmet Uysal`, `Ahmet Kayar`, `Ali Önder Biçer`)** 4 hafta boyunca (Sprint 1–4) **kimin hangi klasör ve dosyalardan sorumlu olduğunu**, **katmanlı mimari yapısını** ve **tüm proje özelliklerini** eksiksiz olarak içerir.

---

## 👥 1. EKİP GÖREV DAĞILIMI VE KİMİN NE YAPTIĞI

| Ekip Üyesi | Rol / Katman | Sorumlu Olduğu Jira Görevleri | Sorumlu Olduğu Ana Klasörler & Modüller |
| :--- | :--- | :--- | :--- |
| **Ahmet Kayra Altıparmak (AA)** | **Backend Mimarı** *(Veritabanı, Auth/JWT/RBAC, Rezervasyon Motoru, Ödeme Motoru)* | `AIR-44` (Hafta 1), `AIR-42` (Hafta 1), `AIR-50` (Hafta 2), `AIR-52` (Hafta 3) | `data/`, `backend/db.js`, `backend/auth.js`, `backend/middleware/`, `backend/services/pricingAndAvailabilityService.js`, `01-user*`, `04-reservation*`, `05-payment*` |
| **Ahmet Uysal (AU)** | **Backend Geliştirici** *(İlan CRUD, Arama Servisi, Yorum, Mesajlaşma, Favoriler, Admin API)* | `AIR-45` (Hafta 1), `AIR-48` (Hafta 2), `AIR-54` (Hafta 3), `AIR-56` (Hafta 4), `AIR-22` (Hafta 4), `AIR-23` (Hafta 4) | `server.js`, `backend/config/`, `02-listing*`, `03-search*`, `06-review*`, `07-message*`, `08-favorite*`, `09-admin*` |
| **Ahmet Kayar (AK)** | **Frontend Geliştirici** *(Giriş/Profil, Arama/Keşfet, İlan Detay, Rezervasyon/Ödeme, Favori UI, Tema & Responsive)* | `AIR-43` (Hafta 1), `AIR-49` (Hafta 2), `AIR-46` (Hafta 2), `AIR-51` (Hafta 3), `AIR-53` (Hafta 3), `AIR-29` (Hafta 4) | `index.html`, `public/index.html`, `public/css/`, `public/js/layers/`, `01-kullanici-yonetimi/`, `03-arama-ve-filtreleme/`, `04-rezervasyon-yonetimi/`, `05-odeme-yonetimi/`, `08-favoriler/` |
| **Ali Önder Biçer (AB)** | **Frontend Geliştirici** *(İlan Sihirbazı & Takvim, Puanlama Modalı, Canlı Sohbet & Silme, Gizli Admin UI)* | `AIR-47` (Hafta 1), `AIR-55` (Hafta 3), `AIR-57` (Hafta 4), `AIR-31` (Hafta 4) | `admin.html`, `public/admin.html`, `02-ilan-yonetimi/`, `06-degerlendirme-ve-yorum/`, `07-mesajlasma/`, `09-admin-yonetimi/` |

### 🧑‍💻 Kişi Bazlı Ayrıntılı Görev Özeti
* **Ahmet Kayra Altıparmak (AA — Backend Mimarı):**
  * **Hafta 1 (`AIR-44`, `AIR-42`):** 7 tablolu SQLite 3 ilişkisel veritabanı şeması (`backend/db.js`), okunabilir SQL/JSON döküm motoru (`data/`), `crypto.scryptSync` parola hashleme & `HS256` JWT üretimi (`backend/auth.js`), RBAC rol denetimi (`backend/middleware/authMiddleware.js`) ve Kullanıcı API katmanları (`01-userRepository/Service/Controller`, `userRoutes.js`).
  * **Hafta 2 (`AIR-50`):** Çift rezervasyon (double-booking) önleme çekirdeği (`pricingAndAvailabilityService.js`) ve Rezervasyon API katmanları (`04-reservationRepository/Service/Controller`, `reservationRoutes.js`).
  * **Hafta 3 (`AIR-52`):** Dinamik sezonluk fiyatlandırma, KDV/temizlik/hizmet bedeli dökümü, 3D ödeme simülasyonu, e-fatura ve iptal/iade hesaplama katmanları (`05-paymentRepository/Service/Controller`, `paymentRoutes.js`).
* **Ahmet Uysal (AU — Backend Geliştirici):**
  * **Hafta 1 (`AIR-45`):** İlan oluşturma, düzenleme, pasife alma, moderasyon onay akışı ve görsel galerisi API'leri (`02-listingRepository/Service/Controller`, `listingManageRoutes.js`).
  * **Hafta 2 (`AIR-48`):** Şehir, ilçe, tarih müsaitliği, misafir kapasitesi, fiyat aralığı ve olanak bazlı çoklu arama/filtreleme API katmanları (`03-searchRepository/Service/Controller`, `searchRoutes.js`).
  * **Hafta 3 (`AIR-54`):** Yalnızca tamamlanan konaklamalara özel 3 kriterli puanlama/yorum yazma, ev sahibi yanıtı ve spam bildirme API'leri (`06-reviewRepository/Service/Controller`, `reviewRoutes.js`).
  * **Hafta 4 (`AIR-56`, `AIR-22`, `AIR-23`):** Misafir ↔ Ev Sahibi sohbet dizileri, arşivleme ve sohbet silme (`DELETE /api/messages/thread/:threadKey`) API'leri (`07-message*`), Favoriler API'si (`08-favorite*`) ve Admin istatistik/moderasyon/kullanıcı askıya alma-engelleme API'leri (`09-admin*`).
* **Ahmet Kayar (AK — Frontend Geliştirici):**
  * **Hafta 1 (`AIR-43`):** Rol ayrışımlı (Misafir / Ev Sahibi) blurlu seyahat kolajlı giriş-kayıt portalı ve bilgisayardan fotoğraf yüklemeli profil yönetimi (`authAndProfileView.js`), temel CSS tasarım sistemi (`public/css/`), Açık/Karanlık Mod, özel kaydırma çubuğu ve 3 çizgili mobil hamburger menü (`routerAndLayoutController.js`).
  * **Hafta 2 (`AIR-49`, `AIR-46`):** Küresel & 81 il destekli modern arama çubuğu (`🔍 Ara` butonlu filtreleme), kategori hapları, filtre/sıralama popover'ları (`exploreAndSearchView.js`) ve fotoğraf galerili ilan detay ekranı.
  * **Hafta 3 (`AIR-51`, `AIR-53`):** Detay sayfası müsaitlik takvimi & kişi stepper'ı (`bookingAndTripsView.js`), `Rezervasyonlarım` yönetimi, 3D kredi kartlı ödeme ekranı, e-fatura/dekont modalı ve Ev Sahibi `Kazanç ve Ödemeler` sekme yönetimi (`paymentAndFinanceView.js`).
  * **Hafta 4 (`AIR-29`):** Modern hafif opak manzara arka planlı ve cam efektli `❤️ Favorilerim` sayfası (`favoritesView.js`) ve Vercel/statik yayın yedek motoru entegrasyonu (`apiClientService.js`, `fallback-engine.js`).
* **Ali Önder Biçer (AB — Frontend Geliştirici):**
  * **Hafta 1 (`AIR-47`):** 5 adımlı Ev Sahibi İlan Oluşturma/Düzenleme Sihirbazı, 81 il/ilçe + dünya şehirleri seçici, canlı ilan önizleme kartı, vitrin fotoğraf sıralama ve müsaitlik takvimi (`hostAndWizardView.js`, `constants.js`).
  * **Hafta 3 (`AIR-55`):** 3 kriterli yıldız puanlama modalı, yorum yazma, ev sahibi yanıtı ve spam şikayet arayüzü (`reviewModalView.js`).
  * **Hafta 4 (`AIR-57`, `AIR-31`):** Manzara arka planlı cam efektli (glassmorphism) canlı sohbet, arşivleme ve **Sohbeti Sil** onay akışı (`messagingView.js`); tamamen izole gizli Yönetici Portalı (`/yonetim-paneli`, `admin.html`, `adminPortalView.js`, `admin-portal.js`).

---

## 🏛️ 2. KATMANLI MİMARİ (N-TIER ARCHITECTURE) DİZİN YAPISI VE KLASÖR AÇIKLAMALARI

Her klasörün içerisinde GitHub'da doğrudan görüntülenebilen detaylı **`README.md`** açıklaması ve sorumlu ekip üyesi bilgisi yer alır:

```text
STAYNOVA-AIRBNB/
├── index.html                                      # Ana Site Giriş Noktası — Ahmet Kayar (AK)
├── admin.html                                      # Gizli Admin Portalı (/yonetim-paneli) — Ali Önder Biçer (AB)
├── server.js                                       # HTTP Sunucu & Modül Yönlendiricisi — Ahmet Uysal (AU)
├── vercel.json                                     # Vercel Canlı Yayın & /yonetim-paneli Yönlendirme Ayarı — Ahmet Kayar (AK)
├── package.json                                    # Proje Yapılandırması (Node >= 22)
├── data/                                           # [Klasör README] SQLite 3 + SQL/JSON Dökümleri — Ahmet Kayra Altıparmak (AA)
│   ├── README.md                                   # Veritabanı Klasörü Açıklaması ve Tablo Listesi
│   ├── staynova.sqlite                             # SQLite 3 İlişkisel Veritabanı Dosyası (Binary)
│   ├── staynova_veritabani.sql                     # Okunabilir SQL Şema (CREATE TABLE) ve Veri (INSERT) Dosyası
│   └── staynova_veritabani.json                    # Okunabilir JSON Formatında Tüm Veritabanı Tabloları
├── backend/                                        # [Klasör README] Arka Yüz Katmanlı Mimari — AA & AU
│   ├── README.md                                   # Backend Genel Mimarisi ve Sorumluluk Dağılımı
│   ├── db.js                                       # SQLite Şeması, Başlangıç Verileri ve SQL/JSON Senkronizasyonu (AA)
│   ├── auth.js                                     # Scrypt Şifreleme ve HS256 JWT Motoru (AA)
│   ├── config/                                     # Sistem Sabitleri ve 58 İlanlık Örnek Katalog (AU)
│   ├── middleware/authMiddleware.js                # JWT Doğrulama ve RBAC Rol Denetimi Ara Katmanı (AA)
│   ├── services/pricingAndAvailabilityService.js   # Çift Rezervasyon Önleme & Dinamik Fiyat Çekirdeği (AA)
│   ├── layers/                                     # [Klasör README] 3 Katmanlı Backend Çekirdeği (AA & AU)
│   │   ├── 01-data-access-repositories/            # KATMAN 1: Veri Erişim Katmanı (01..09 Repository + README)
│   │   ├── 02-business-logic-services/             # KATMAN 2: İş Mantığı Katmanı (01..09 Service + README)
│   │   └── 03-presentation-controllers/            # KATMAN 3: Kontrolcü Katmanı (01..09 Controller + README)
│   └── modules/                                    # KATMAN 4: Yönlendirme Katmanı (01..09 Routes + README)
└── public/                                         # [Klasör README] Ön Yüz Uygulaması (Vercel Output) — AK & AB
    ├── README.md                                   # Ön Yüz Klasörü Açıklaması ve Modül Sahipliği
    ├── index.html & admin.html                     # Canlı Yayın Giriş Sayfaları (AK & AB)
    ├── favicon.svg                                 # StayNova Sekme Logosu (AK)
    ├── css/                                        # Modüler Tasarım Katmanı + README (Açık/Karanlık Mod, Responsive) (AK)
    └── js/
        ├── layers/                                 # Ön Yüz Katmanları + README (01-config, 02-state, 03-api, 04-controller) (AK & AB)
        ├── fallback-engine.js                      # Vercel & Statik Yayın Yerel API Yedek Motoru (AK)
        └── modules/                                # KATMAN 5: Ön Yüz Görünüm Modülleri (01..09 View + README) (AK & AB)
```

### 📂 Klasör Bazlı Dokümantasyon Bağlantıları
* [data/README.md](data/README.md) — Veritabanı dosyaları (`staynova.sqlite`, `.sql`, `.json`) *(Ahmet Kayra Altıparmak)*
* [backend/README.md](backend/README.md) — Backend mimarisi ve temel servisler *(Ahmet Kayra Altıparmak & Ahmet Uysal)*
* [backend/layers/README.md](backend/layers/README.md) — Repository, Service ve Controller katman özeti *(Ahmet Kayra Altıparmak & Ahmet Uysal)*
* [backend/modules/README.md](backend/modules/README.md) — 9 modülün REST API rotaları *(Ahmet Kayra Altıparmak & Ahmet Uysal)*
* [public/README.md](public/README.md) — Ön yüz yapısı ve Vercel canlı yayın dizini *(Ahmet Kayar & Ali Önder Biçer)*
* [public/css/README.md](public/css/README.md) — Modüler CSS, Karanlık/Açık Mod ve Mobil Responsive *(Ahmet Kayar)*
* [public/js/layers/README.md](public/js/layers/README.md) — Ön yüz katmanları (Config, State, API, Router) *(Ahmet Kayar & Ali Önder Biçer)*
* [public/js/modules/README.md](public/js/modules/README.md) — 9 ön yüz görünüm modülü *(Ahmet Kayar & Ali Önder Biçer)*

---
---

# 📅 1. HAFTA: AIR Sprint 1 — Temel Altyapı, Yetkilendirme ve İlan Girişi

## 🖥️ 1. Haftada Sitenin Genel Görünümü Nasıldır? (Hoca Sorarsa Gösterilecek Durum)
1. Haftanın sonunda sitede henüz Keşfet Arama Motoru, Ödeme, Yorumlar, Mesajlaşma veya Favoriler **yoktur**.
- Site açıldığında kullanıcıyı doğrudan **e-Okul tarzı ikiye ayrılmış "Misafir Giriş/Kayıt" ve "Ev Sahibi Giriş/Kayıt" Portalı (`AIR-43`)** karşılar.
- Üst menüde yalnızca **3 sekme** görünür:
  1. `🔐 Giriş & Kayıt Portalı (AIR-42 / AIR-43)`
  2. `👤 Profil Yönetimi (AIR-43)`
  3. `🏠 Ev Sahibi İlan Sihirbazı & Müsaitlik Takvimi (AIR-45 / AIR-47)`

> 💡 **Hocaya 1. Hafta Görünümünü Canlı Göstermek İçin:** `public/js/layers/04-controller-layer/routerAndLayoutController.js` içindeki `tabs` dizisini 1. hafta modunda çalıştırmak için aşağıdaki 1. hafta menü kodunu kullanabilirsiniz:
```javascript
// 1. HAFTA (SPRINT 1) ÜST MENÜ VE VARSAYILAN EKRAN GÖRÜNÜM KODU
const tabs = [
  { id: 'auth', label: '🔐 Giriş & Kayıt Portalı (AIR-42/43)' },
  { id: 'profile', label: '👤 Profil Yönetimi (AIR-43)' },
  { id: 'host', label: '🏠 Ev Sahibi İlan Sihirbazı & Takvim (AIR-45/47)' }
];
```
