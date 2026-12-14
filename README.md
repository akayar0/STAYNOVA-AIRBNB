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

---

## 👨‍💻 1. Hafta Görevleri ve Yazılacak Kaynak Kodlar

### 🔹 1. `AIR-44`: [BE] Veritabanı Şeması ve ERD Modellemesi — **(Ahmet Kayra Altıparmak (AA))**
* **Dosya:** `backend/db.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-44-db-schema-and-erd
  git add backend/db.js backend/config/constants.js
  git commit -m "feat(AIR-44): design relational SQLite schema, foreign keys and ERD seed data"
  ```
* **Yazılacak Kaynak Kod (`backend/db.js`):**
```javascript
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'staynova.sqlite'));

function initDb() {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'guest', -- 'guest' | 'host' | 'admin'
      phone TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      city TEXT DEFAULT 'İstanbul',
      preferences_json TEXT DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'active', -- 'active' | 'frozen' | 'suspended' | 'banned'
      status_reason TEXT DEFAULT '',
      reset_code TEXT DEFAULT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      host_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      property_type TEXT NOT NULL, -- 'daire' | 'villa' | 'otel_odasi' | 'bungalov' | 'paylasimli_oda'
      category_label TEXT NOT NULL,
      city TEXT NOT NULL,
      district TEXT NOT NULL,
      neighborhood TEXT DEFAULT '',
      address TEXT NOT NULL,
      lat REAL DEFAULT 36.8969,
      lng REAL DEFAULT 30.7133,
      base_price REAL NOT NULL,
      cleaning_fee REAL NOT NULL DEFAULT 0,
      max_adults INTEGER NOT NULL DEFAULT 2,
      max_children INTEGER NOT NULL DEFAULT 1,
      bedrooms INTEGER NOT NULL DEFAULT 1,
      beds INTEGER NOT NULL DEFAULT 1,
      bathrooms INTEGER NOT NULL DEFAULT 1,
      amenities_json TEXT NOT NULL DEFAULT '[]',
      photos_json TEXT NOT NULL DEFAULT '[]',
      seasonal_multipliers_json TEXT NOT NULL DEFAULT '[]',
      blocked_dates_json TEXT NOT NULL DEFAULT '[]',
      cancellation_policy TEXT NOT NULL DEFAULT 'esnek',
      status TEXT NOT NULL DEFAULT 'active',
      moderation_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_code TEXT NOT NULL UNIQUE,
      listing_id INTEGER NOT NULL,
      guest_id INTEGER NOT NULL,
      host_id INTEGER NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      nights INTEGER NOT NULL,
      adults INTEGER NOT NULL DEFAULT 1,
      children INTEGER NOT NULL DEFAULT 0,
      nightly_breakdown_json TEXT NOT NULL DEFAULT '[]',
      accommodation_total REAL NOT NULL,
      cleaning_fee REAL NOT NULL,
      service_fee REAL NOT NULL,
      tax_amount REAL NOT NULL,
      total_price REAL NOT NULL,
      host_net_payout REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'confirmed' | 'cancelled' | 'completed'
      cancellation_reason TEXT DEFAULT '',
      refund_amount REAL DEFAULT 0,
      guest_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (guest_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_code TEXT NOT NULL UNIQUE,
      invoice_no TEXT NOT NULL,
      reservation_id INTEGER NOT NULL,
      guest_id INTEGER NOT NULL,
      host_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      refunded_amount REAL NOT NULL DEFAULT 0,
      host_payout REAL NOT NULL,
      platform_commission REAL NOT NULL,
      tax_amount REAL NOT NULL,
      card_holder TEXT NOT NULL,
      card_masked TEXT NOT NULL,
      card_brand TEXT NOT NULL DEFAULT 'Mastercard',
      installments INTEGER NOT NULL DEFAULT 1,
      payment_status TEXT NOT NULL DEFAULT 'paid', -- 'paid' | 'failed' | 'refunded'
      created_at TEXT NOT NULL,
      FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id INTEGER NOT NULL UNIQUE,
      listing_id INTEGER NOT NULL,
      guest_id INTEGER NOT NULL,
      cleanliness_rating INTEGER NOT NULL,
      location_rating INTEGER NOT NULL,
      communication_rating INTEGER NOT NULL,
      overall_rating REAL NOT NULL,
      comment TEXT NOT NULL,
      host_reply TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'approved',
      report_reason TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      thread_key TEXT NOT NULL,
      listing_id INTEGER NOT NULL,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      archived_by_sender INTEGER NOT NULL DEFAULT 0,
      archived_by_receiver INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      listing_id INTEGER NOT NULL,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(user_id, listing_id)
    );
  `);
}
module.exports = { db, initDb };
```

---

### 🔹 2. `AIR-42`: [BE] Kayıt, Giriş, JWT Oturum Açma ve Rol Kontrolleri — **(Ahmet Kayra Altıparmak (AA))**
* **Dosyalar:**
  * `backend/auth.js`
  * `backend/middleware/authMiddleware.js`
  * `backend/layers/01-data-access-repositories/01-userRepository.js`
  * `backend/layers/02-business-logic-services/01-userService.js`
  * `backend/layers/03-presentation-controllers/01-userController.js`
  * `backend/modules/01-kullanici-yonetimi/userRoutes.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-42-auth-jwt-rbac
  git add backend/auth.js backend/middleware/authMiddleware.js backend/layers/01-data-access-repositories/01-userRepository.js backend/layers/02-business-logic-services/01-userService.js backend/layers/03-presentation-controllers/01-userController.js backend/modules/01-kullanici-yonetimi/userRoutes.js
  git commit -m "feat(AIR-42): implement scrypt password hashing, HS256 JWT token engine and RBAC user layers"
  ```
* **Yazılacak Kaynak Kod (`backend/auth.js` & `01-userService.js`):**
```javascript
// backend/auth.js — Scrypt Şifreleme & HS256 JWT Motoru (Ahmet Kayra Altıparmak (AA))
const crypto = require('node:crypto');
const JWT_SECRET = process.env.JWT_SECRET || 'StayNova_Super_Secret_JWT_Key_2026_!@#';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt$${salt}$${derivedKey}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  const [, salt, keyHex] = parts;
  const derivedKey = crypto.scryptSync(String(password), salt, 64);
  const storedKeyBuf = Buffer.from(keyHex, 'hex');
  return crypto.timingSafeEqual(derivedKey, storedKeyBuf);
}

function signJwt(payload, expiresInSeconds = 60 * 60 * 24 * 7) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = { ...payload, iat: now, exp: now + expiresInSeconds };
  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(signingInput).digest('base64url');
  return `${signingInput}.${signature}`;
}
```
```javascript
// backend/layers/02-business-logic-services/01-userService.js — Rol Ayrışımlı Giriş & Kayıt (Ahmet Kayra Altıparmak (AA))
loginUser(body) {
  const { email, password, reactivate, expectedRole } = body;
  const user = userRepository.findByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return { status: 401, data: { error: 'E-posta adresi veya şifre hatalı.' } };
  }
  // e-Okul Tarzı Rol İzolasyonu (Misafir kapısından Ev Sahibi giremez, Admin ana siteden giremez)
  if (expectedRole && user.role !== expectedRole) {
    return {
      status: 403,
      data: { error: `Bu giriş bölümü yalnızca ${expectedRole.toUpperCase()} hesapları içindir.` }
    };
  }
  if (user.status === 'suspended') {
    const reasonText = user.status_reason || 'Platform kuralları ve güvenlik politikaları gereği hesabınız incelemeye alınmıştır.';
    return { status: 403, data: { error: `Hesabınız askıya alınmıştır. Gerekçe: ${reasonText}` } };
  }
  if (user.status === 'banned') {
    return { status: 403, data: { error: 'Hesabınız sistem yöneticisi tarafından kalıcı olarak engellenmiştir. Sisteme erişebilmek için lütfen yeniden kayıt olunuz.' } };
  }
  const token = signJwt({ sub: user.id, email: user.email, role: user.role, name: user.name });
  return { status: 200, data: { message: 'Giriş başarılı.', token, user: formatUser(user) } };
}
```

---

### 🔹 3. `AIR-43`: [FE] Kayıt, Giriş ve Misafir Profil Sayfaları — **(Ahmet Kayar (AK))**
* **Dosyalar:**
  * `public/js/modules/01-kullanici-yonetimi/authAndProfileView.js`
  * `public/css/modules/admin-and-modals.css`
* **Öne Çıkan Özellikler:**
  * **Tam Ekran Blurlu Seyahat Poster Kolajı & Sıfır Scroll Kompakt Kart:** Giriş/Kayıt sayfasında arka planda 18 destinasyonluk blurlu ve yarı saydam poster kolajı (`.auth-poster-backdrop`) yer alır. Ortadaki kompakt kart (`max-width: 460px`) ekrana tam sığar (dikey scroll gerektirmez).
  * **Arka Plan Oynamadan Yumuşak Giriş ↔ Kayıt Geçişi (`switchAuthPortalState`):** Giriş Yap ve Kayıt Ol modları veya Misafir/Ev Sahibi sekmeleri arasında geçiş yapılırken tüm sayfa yerine yalnızca `#authCardInnerContainer` güncellenir; böylece arka plan resmi kesinlikle küçülüp büyümez ve sabit kalır.
  * **Sadeleştirilmiş `Kullanıcı Profili` ve Bilgisayardan Resim Yükleme (`onProfileAvatarSelected`):** Profil sayfası başlığı sadeleştirilerek yalnızca **`Kullanıcı Profili`** olarak ayarlanmış, sağ sütundaki eski JWT/RBAC kutusu kaldırılmış ve URL kutusu yerine kullanıcının kendi bilgisayarından fotoğraf seçip otomatik sıkıştırarak (`FileReader` + `<canvas>` Base64 Data URL) yükleyebileceği **`📷 Bilgisayardan Resim Yükle`** butonu eklenmiştir.
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-43-auth-and-profile-ui
  git add public/js/modules/01-kullanici-yonetimi/authAndProfileView.js public/css/modules/admin-and-modals.css
  git commit -m "feat(AIR-43): build zero-scroll travel backdrop auth portal and local avatar upload profile UI"
  ```
* **Yazılacak Kaynak Kod (`public/js/modules/01-kullanici-yonetimi/authAndProfileView.js`):**
```javascript
// MODÜL 1: KULLANICI YÖNETİMİ ÖN YÜZÜ (Ahmet Kayar (AK))
Object.assign(app, {
  // Giriş <-> Kayıt ve Misafir <-> Ev Sahibi geçişlerinde arka plan kolajını oynatmadan yalnız iç kartı günceller
  switchAuthPortalState(role, mode) {
    if (!this.state.authPortal) this.state.authPortal = { activeRole: 'guest', registerRole: 'guest', mode: 'login' };
    if (role) {
      this.state.authPortal.activeRole = role;
      this.state.authPortal.registerRole = role;
    }
    if (mode) {
      this.state.authPortal.mode = mode;
    }
    const innerEl = document.getElementById('authCardInnerContainer');
    if (innerEl) {
      innerEl.innerHTML = this.renderAuthCardInnerHtml();
      return;
    }
    this.renderAll();
  },

  renderAuthView() {
    if (!this.state.authPortal) {
      this.state.authPortal = { activeRole: 'guest', registerRole: 'guest', mode: 'login' };
    }
    return `
      <div class="auth-page-stage">
        ${this.renderAuthPosterBackdrop()}
        <div class="auth-center-modal-card" id="authCardInnerContainer">
          ${this.renderAuthCardInnerHtml()}
        </div>
      </div>
    `;
  },

  // Kullanıcının bilgisayarından seçtiği resmi Canvas ile optimize ederek Base64 olarak profile yazar
  onProfileAvatarSelected(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 280;
        let w = img.width, h = img.height;
        if (w > h && w > maxDim) { h = Math.round((h * maxDim) / w); w = maxDim; }
        else if (h > maxDim) { w = Math.round((w * maxDim) / h); h = maxDim; }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.84);
        document.getElementById('profileAvatarHiddenInput').value = compressedDataUrl;
        document.getElementById('profileAvatarPreviewBox').innerHTML =
          `<img src="${compressedDataUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`;
        this.toast('Fotoğraf seçildi. "Değişiklikleri Kaydet" butonuna basarak profilinize uygulayabilirsiniz.', 'info');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  },

  async saveProfile(form) {
    const fd = new FormData(form);
    const res = await this.api('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify({
        name: fd.get('name'),
        phone: fd.get('phone'),
        city: fd.get('city'),
        avatar: fd.get('avatar'),
        bio: fd.get('bio'),
        preferences: { currency: fd.get('currency'), language: fd.get('language') }
      })
    });
    this.state.user = res.user;
    this.toast(res.message, 'success');
    this.renderAll();
  }
});
```

---

### 🔹 4. `AIR-45`: [BE] İlan CRUD İşlemleri ve Görsel Yükleme Servisi — **(Ahmet Uysal (AU))**
* **Dosyalar:**
  * `backend/layers/01-data-access-repositories/02-listingRepository.js`
  * `backend/layers/02-business-logic-services/02-listingService.js`
  * `backend/layers/03-presentation-controllers/02-listingController.js`
  * `backend/modules/02-ilan-yonetimi/listingManageRoutes.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-45-listing-crud-and-media-service
  git add backend/layers/01-data-access-repositories/02-listingRepository.js backend/layers/02-business-logic-services/02-listingService.js backend/layers/03-presentation-controllers/02-listingController.js backend/modules/02-ilan-yonetimi/listingManageRoutes.js
  git commit -m "feat(AIR-45): implement layered listing CRUD endpoints and multi-photo gallery storage"
  ```
* **Yazılacak Kaynak Kod (`02-listingService.js`):**
```javascript
// backend/layers/02-business-logic-services/02-listingService.js (Ahmet Uysal (AU))
const { listingRepository } = require('../01-data-access-repositories/02-listingRepository');
const { CATEGORY_LABELS } = require('../../config/constants');
const { enrichListing } = require('../../services/pricingAndAvailabilityService');

const listingService = {
  createListing(authUser, body) {
    if (!authUser || !['host', 'admin'].includes(authUser.role)) {
      return { status: 403, data: { error: 'İlan oluşturmak için Ev Sahibi (Host) yetkisi gereklidir.' } };
    }
    const propType = body.propertyType || 'daire';
    const created = listingRepository.createListing({
      hostId: authUser.id,
      title: body.title,
      description: body.description,
      propertyType: propType,
      categoryLabel: CATEGORY_LABELS[propType] || 'Konut & Otel',
      city: body.city,
      district: body.district,
      address: body.address,
      basePrice: Number(body.basePrice) || 2500,
      cleaningFee: Number(body.cleaningFee) || 400,
      maxAdults: Number(body.maxAdults) || 2,
      maxChildren: Number(body.maxChildren) || 1,
      bedrooms: Number(body.bedrooms) || 1,
      beds: Number(body.beds) || 1,
      bathrooms: Number(body.bathrooms) || 1,
      amenitiesJson: JSON.stringify(body.amenities || []),
      photosJson: JSON.stringify(body.photos || []),
      seasonalMultipliersJson: JSON.stringify(body.seasonalMultipliers || []),
      blockedDatesJson: JSON.stringify(body.blockedDates || []),
      cancellationPolicy: body.cancellationPolicy || 'esnek',
      status: 'pending_approval',
      moderationNote: 'Yönetici (Admin) moderasyon onayı bekleniyor.',
      createdAt: new Date().toISOString()
    });
    return { status: 201, data: { message: 'İlanınız oluşturuldu ve Moderasyon Onayı için yöneticiye iletildi.', listing: enrichListing(created) } };
  }
};
```

---

### 🔹 5. `AIR-47`: [FE] Ev Sahibi İlan Oluşturma/Düzenleme Sihirbazı ve Müsaitlik Takvimi — **(Ali Önder Biçer (AB))**
* **Dosyalar:**
  * `public/js/modules/02-ilan-yonetimi/hostAndWizardView.js`
  * `public/js/layers/01-config-layer/constants.js`
* **Öne Çıkan Özellikler:**
  * **Sade `İLAN OLUŞTUR` Başlığı ve Tamamen Boş Başlangıç Alanları:** Yeni ilan oluştururken başlıkta emoji veya sihirbaz ifadesi olmadan doğrudan **`İLAN OLUŞTUR`** yazar ve tüm form alanları (`title: ''`, `propertyType: ''`, `city: ''`, `district: ''`, `basePrice: ''`, `maxAdults: 0`, `amenities: []`, `photos: []` vb.) tamamen boş/seçimsiz başlar; ev sahibi tüm bilgileri kendisi doldurur.
  * **Türkiye'nin 81 İli ve Tüm Resmi İlçeleri + Modern Popover & Stepper:** `constants.js` içindeki `TURKEY_PROVINCES_DISTRICTS` veri tabanı ile 2. adımda aranabilir 81 İl ve seçilen ile ait tüm resmi İlçeler modern açılır kartlarla seçilir; kapasite sayıları `−` / `+` stepper butonlarıyla ayarlanır.
  * **Sağ Sütunda Canlı İlan Önizlemesi & Adım Kontrolü Kartı (`renderWizardLivePreviewHtml`, `updateWizardPreviewDom`):** Ev sahibi sol tarafta bilgileri girdikçe sağdaki sabit (`sticky`) önizleme kartı anlık olarak dolar. Ayrıca 5 adımın her biri için tıklanabilir **`Tamam` / `Eksik`** durum satırları sayesinde ev sahibi önceki adımlarda eksik veya hata olup olmadığını anında görüp tek tıkla ilgili adıma dönebilir.
  * **Cihazdan Fotoğraf Yükleme (`onWizardPhotosSelected`):** İlan sihirbazı 4. adımda kullanıcının kendi bilgisayarından veya telefonundan tek seferde bir veya birden fazla fotoğraf seçerek (`<canvas>` 1280px otomatik optimizasyonu ve Base64 Data URL) galeriye anında ekleyebilmesi sağlandı.
  * **Özel Estetik `+ İLAN OLUŞTUR` Butonu (`.btn-create-listing`):** Ev Sahibi Paneli'ndeki butonun önüne `+` simgesi eklendi, rengi daha açık ve canlı mercan-pembe gradyana (`#ff6b8b` → `#ff4b72`) dönüştürüldü, modern yuvarlatılmış pill hatları ve yumuşak ışıltı gölgesiyle estetik bir görünüme kavuşturuldu.
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-47-host-wizard-and-calendar-ui
  git add public/js/modules/02-ilan-yonetimi/hostAndWizardView.js public/js/layers/01-config-layer/constants.js
  git commit -m "feat(AIR-47): create blank-start 5-step listing wizard with 81 provinces/districts and live preview card"
  ```
* **Yazılacak Kaynak Kod (`public/js/modules/02-ilan-yonetimi/hostAndWizardView.js`):**
```javascript
// MODÜL 2: İLAN OLUŞTURMA, 81 İL/İLÇE SEÇİCİ, CANLI ÖNİZLEME KARTI VE TAKVİM (Ali Önder Biçer (AB))
Object.assign(app, {
  initWizard(existingListing = null) {
    this.state.wizardStep = 1;
    // Yeni ilanda tüm seçenekler boş/sıfır başlar, ev sahibi kendisi doldurur
    this.state.wizardData = existingListing ? { ...existingListing } : {
      id: null,
      title: '',
      description: '',
      propertyType: '',
      city: '',
      district: '',
      neighborhood: '',
      address: '',
      basePrice: '',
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
      requireModeration: true
    };
  },

  // Sağ sütundaki Canlı İlan Önizlemesi & Adım Kontrolü kartını her tuş vuruşunda günceller
  updateWizardPreviewDom() {
    this.syncWizardDomInputs();
    const container = document.getElementById('wizardLivePreviewContainer');
    if (container) {
      container.innerHTML = this.renderWizardLivePreviewHtml();
    }
  },

  setWizardCoverPhoto(idx) {
    const photos = this.state.wizardData.photos;
    photos.forEach((p, i) => { p.isCover = i === idx; });
    const [selected] = photos.splice(idx, 1);
    photos.unshift(selected);
    this.renderAll();
  },

  toggleWizardBlockedDate(dateStr) {
    const arr = this.state.wizardData.blockedDates;
    const idx = arr.indexOf(dateStr);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(dateStr);
    this.renderAll();
  }
});
```

---
---

# 📅 2. HAFTA: AIR Sprint 2 — Keşif, Arama Algoritmaları ve İlan Detayları

## 🖥️ 2. Haftada Sitenin Genel Görünümü Nasıldır? (Hoca Sorarsa Gösterilecek Durum)
2. Haftanın sonunda 1. haftadaki Giriş/Profil ve İlan Sihirbazına ek olarak **Keşfet & Gelişmiş Arama Motoru (`AIR-48`/`49`)**, **İlan Detay Sayfası, Fotoğraf Galerisi, Coğrafi Harita (`AIR-46`)** ve **Double-Booking Çakışma Kontrolü (`AIR-50`)** devreye girer.
- Henüz 3. haftanın **3D Kredi Kartı Ödeme Modalı / E-Fatura** ve **Yorum/Puanlama** ekranları ile 4. haftanın **Favoriler / Canlı Sohbet / Admin** ekranları menüde yoktur.

> 💡 **Hocaya 2. Hafta Görünümünü Canlı Göstermek İçin:** `public/js/layers/04-controller-layer/routerAndLayoutController.js` içindeki `tabs` dizisini 2. hafta modunda çalıştırmak için şu kodu kullanabilirsiniz:
```javascript
// 2. HAFTA (SPRINT 2) ÜST MENÜ GÖRÜNÜM KODU
const tabs = [
  { id: 'explore', label: '🔍 Keşfet & Filtreli Arama (AIR-48/49)' },
  { id: 'host', label: '🏠 Ev Sahibi İlan Sihirbazı (Sprint 1)' },
  { id: 'profile', label: '👤 Profilim (Sprint 1)' }
];
```

---

## 👨‍💻 2. Hafta Görevleri ve Yazılacak Kaynak Kodlar

### 🔹 1. `AIR-48`: [BE] Konum, Tarih, Misafir ve Fiyat Filtreli Arama Servisi — **(Ahmet Uysal (AU))**
* **Dosyalar:**
  * `backend/layers/01-data-access-repositories/03-searchRepository.js`
  * `backend/layers/02-business-logic-services/03-searchService.js`
  * `backend/layers/03-presentation-controllers/03-searchController.js`
  * `backend/modules/03-arama-ve-filtreleme/searchRoutes.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-48-search-and-filter-service
  git add backend/layers/01-data-access-repositories/03-searchRepository.js backend/layers/02-business-logic-services/03-searchService.js backend/layers/03-presentation-controllers/03-searchController.js backend/modules/03-arama-ve-filtreleme/searchRoutes.js
  git commit -m "feat(AIR-48): implement location, date availability, guest capacity and price filtering search service"
  ```
* **Yazılacak Kaynak Kod (`03-searchService.js`):**
```javascript
// backend/layers/02-business-logic-services/03-searchService.js (Ahmet Uysal (AU))
searchAndFilterListings(searchParams) {
  let listings = searchRepository.getAllRawListings().map(enrichListing).filter(l => l.status === 'active');

  const location = (searchParams.get('location') || '').trim().toLowerCase();
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const adults = Number(searchParams.get('adults') || 0);
  const children = Number(searchParams.get('children') || 0);
  const maxPrice = Number(searchParams.get('maxPrice') || 0);

  if (location) {
    listings = listings.filter(l =>
      l.city.toLowerCase().includes(location) ||
      l.district.toLowerCase().includes(location) ||
      l.title.toLowerCase().includes(location)
    );
  }
  if (adults > 0 || children > 0) {
    listings = listings.filter(l => l.maxAdults >= adults && l.maxGuests >= (adults + children));
  }
  if (maxPrice > 0) {
    listings = listings.filter(l => l.basePrice <= maxPrice);
  }
  if (checkIn && checkOut) {
    const reqDates = getDatesBetween(checkIn, checkOut);
    listings = listings.filter(l => reqDates.every(d => !l.unavailableDates.includes(d)));
  }
  return { status: 200, data: { listings } };
}
```

---

### 🔹 2. `AIR-49` & `AIR-46`: [FE] Arama Çubuğu, Filtre Paneli, İlan Detay, Galeri ve Harita — **(Ahmet Kayar (AK))**
* **Dosyalar:**
  * `public/js/modules/03-arama-ve-filtreleme/exploreAndSearchView.js`
  * `public/js/modules/04-rezervasyon-yonetimi/bookingAndTripsView.js`
  * `public/css/modules/search-and-cards.css`
* **Öne Çıkan Özellikler:**
  * **Modern Airbnb Tarzı Açılır Popover Menüler (`.custom-popover-menu`):** Eski tarayıcı `<select>` listeleri yerine **Konum / Bölge**, **Misafir Kapasitesi** (`−` / `+` dairesel stepper butonları) ve **Sırala** için modern yüzen açılır kartlar kullanılmıştır.
  * **Yeni Eklenen İlanların İl/İlçelerinin Otomatik Arama Listesine Dahil Edilmesi (`getActiveListingCities`, `buildLocationSuggestions`):** Ev sahibi Türkiye'nin 81 ilinden herhangi birinde yeni bir ilan yayınladığında (ör. `Malatya / Battalgazi`), o il ve ilçe Keşfet üst hızlı filtre butonlarına (`📍 Malatya`) ve Konum Popover listesine otomatik olarak eklenir.
  * **İlan Kartlarında Çift Yönlü Yumuşak Hover Animasyonu:** Kartların üzerine fare ile gelindiğinde (`mouseenter`) ve çıkıldığında (`mouseleave`) `cubic-bezier(0.22, 1, 0.36, 1)` eğrisiyle hem giriş hem çıkışta ipeksi yumuşak geçiş uygulanır.
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-49-AIR-46-search-detail-and-map-ui
  git add public/js/modules/03-arama-ve-filtreleme/exploreAndSearchView.js public/js/modules/04-rezervasyon-yonetimi/bookingAndTripsView.js public/css/modules/search-and-cards.css
  git commit -m "feat(AIR-49,AIR-46): build modern popover search bar, dynamic 81-city suggestions, photo gallery and map view"
  ```
* **Yazılacak Kaynak Kod (`exploreAndSearchView.js`):**
```javascript
// MODÜL 3: ARAMA ÇUBUĞU, MODERN POPOVER SEÇİCİLER VE DİNAMİK ŞEHİR LİSTESİ (Ahmet Kayar (AK))
getActiveListingCities() {
  const baseCities = ['Antalya', 'Muğla', 'İstanbul', 'Nevşehir', 'İzmir', 'Sakarya'];
  const catalog = (this.state.allListingsCatalog && this.state.allListingsCatalog.length > 0)
    ? this.state.allListingsCatalog
    : (this.state.listings || []);
  const seen = new Set(baseCities.map(c => this.trLower(c)));
  const result = [...baseCities];
  catalog.forEach(l => {
    const city = (l.city || '').trim();
    if (city && !seen.has(this.trLower(city))) {
      seen.add(this.trLower(city));
      result.push(city);
    }
  });
  return result;
},

stepFilterGuest(field, delta) {
  const cur = Number(this.state.filters[field] || 0);
  const minVal = field === 'adults' ? 1 : 0;
  this.state.filters[field] = Math.max(minVal, Math.min(16, cur + delta));
  this.renderAll();
},

async setPropertyTypeFilter(type) {
  this.state.filters.propertyType = type;
  await this.applyFilters();
},
async toggleAmenityFilter(key) {
  const arr = this.state.filters.amenities;
  const idx = arr.indexOf(key);
  if (idx >= 0) arr.splice(idx, 1);
  else arr.push(key);
  await this.applyFilters();
},
async updateMaxPriceSlider(val) {
  this.state.filters.maxPrice = Number(val);
  await this.applyFilters();
}
```

---

### 🔹 3. `AIR-50`: [BE] Rezervasyon Oluşturma, Durum Yönetimi ve Çakışma (Double-Booking) Kontrolü — **(Ahmet Kayra Altıparmak (AA))**
* **Dosyalar:**
  * `backend/services/pricingAndAvailabilityService.js`
  * `backend/layers/01-data-access-repositories/04-reservationRepository.js`
  * `backend/layers/02-business-logic-services/04-reservationService.js`
  * `backend/layers/03-presentation-controllers/04-reservationController.js`
  * `backend/modules/04-rezervasyon-yonetimi/reservationRoutes.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-50-reservation-and-double-booking-engine
  git add backend/services/pricingAndAvailabilityService.js backend/layers/01-data-access-repositories/04-reservationRepository.js backend/layers/02-business-logic-services/04-reservationService.js backend/layers/03-presentation-controllers/04-reservationController.js backend/modules/04-rezervasyon-yonetimi/reservationRoutes.js
  git commit -m "feat(AIR-50): implement double-booking prevention engine, reservation lifecycle and calendar release"
  ```
* **Yazılacak Kaynak Kod (`pricingAndAvailabilityService.js` - Çift Rezervasyon Önleme Motoru):**
```javascript
// ÇİFT REZERVASYON (DOUBLE-BOOKING) KONTROLÜ (Ahmet Kayra Altıparmak (AA))
const requestedDates = getDatesBetween(checkIn, checkOut);
const conflictDates = requestedDates.filter(d => listing.unavailableDates.includes(d));
if (conflictDates.length > 0) {
  return {
    valid: false,
    conflict: true,
    conflictDates,
    error: `Çift Rezervasyon Engellendi! Seçilen tarihlerde (${conflictDates.join(', ')}) mülk zaten rezerve edilmiş veya kapalı.`
  };
}
```

---
---

# 📅 3. HAFTA: AIR Sprint 3 — Rezervasyon Motoru, Ödeme Simülasyonu ve Değerlendirmeler

## 🖥️ 3. Haftada Sitenin Genel Görünümü Nasıldır? (Hoca Sorarsa Gösterilecek Durum)
3. Haftanın sonunda 1. ve 2. haftalardaki özelliklere ek olarak:
- **Rezervasyonlarım (`AIR-51`)** sayfası (aktif/geçmiş seyahatler, iptal ve otomatik takvim açma),
- **Dinamik Fiyat Hesaplama Motoru ve Finansal Geçmiş (`AIR-52`)**,
- **3D Kredi Kartı Ödeme Simülasyonu Modalı ve Yazdırılabilir E-Arşiv Fatura (`AIR-53`)**,
- **Tamamlanan Konaklamalar İçin 3 Kriterli (Temizlik, Konum, İletişim) Yorum/Puanlama (`AIR-54` / `AIR-55`)** devreye girer.
- Henüz 4. haftanın **Favorilerim (`❤️`)**, **Canlı Sohbet (`💬`)** ve **Gizli Admin Yönetim Merkezi (`🛡️`)** ekranları menüde yoktur.

> 💡 **Hocaya 3. Hafta Görünümünü Canlı Göstermek İçin:** `public/js/layers/04-controller-layer/routerAndLayoutController.js` içindeki `tabs` dizisini 3. hafta modunda çalıştırmak için şu kodu kullanabilirsiniz:
```javascript
// 3. HAFTA (SPRINT 3) ÜST MENÜ GÖRÜNÜM KODU
const tabs = [
  { id: 'explore', label: '🔍 Keşfet & Ara' },
  { id: 'trips', label: '🧳 Rezervasyonlarım & Yorumlar (AIR-51/54/55)', badge: this.state.reservations.length || null },
  { id: 'finance', label: '💳 3D Ödeme & E-Faturalar (AIR-52/53)' }
];
if (u && u.role === 'host') {
  tabs.push({ id: 'host', label: '🏠 Ev Sahibi & İlan Yönetimi' });
}
```

---

## 👨‍💻 3. Hafta Görevleri ve Yazılacak Kaynak Kodlar

### 🔹 1. `AIR-51`: [FE] Rezervasyon Adımları, Tarih/Misafir Seçimi ve Rezervasyon Özeti — **(Ahmet Kayar (AK))**
* **Dosya:** `public/js/modules/04-rezervasyon-yonetimi/bookingAndTripsView.js`
* **Öne Çıkan Özellikler:**
  * **Misafir Sayısı `−` / `+` Stepper Seçicisi (`stepBookingGuest`):** İlan detay sayfasındaki rezervasyon kartında yetişkin ve çocuk sayıları klasik `<select>` yerine dairesel `−` / `+` butonlarıyla anlık olarak artırılıp azaltılır ve fiyat özeti (`recalculateBookingDraft`) otomatik hesaplanır.
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-51-booking-steps-and-trips-ui
  git add public/js/modules/04-rezervasyon-yonetimi/bookingAndTripsView.js
  git commit -m "feat(AIR-51): implement interactive date/guest stepper, booking summary and reservation history view"
  ```
* **Yazılacak Kaynak Kod (`bookingAndTripsView.js`):**
```javascript
// MODÜL 4: TARİH/MİSAFİR STEPPER SEÇİMİ VE REZERVASYON ÖZETİ HESAPLAMA (Ahmet Kayar (AK))
async stepBookingGuest(field, delta, maxVal) {
  const cur = Number(this.state.bookingDraft[field] || 0);
  const minVal = field === 'adults' ? 1 : 0;
  this.state.bookingDraft[field] = Math.max(minVal, Math.min(maxVal, cur + delta));
  await this.recalculateBookingDraft();
  this.renderAll();
},

async recalculateBookingDraft() {
  const l = this.state.selectedListing;
  if (!l) return;
  const d = this.state.bookingDraft;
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
  this.state.bookingDraft.calcResult = calc;
},

async cancelReservation(reservationId) {
  const res = await this.api(`/api/reservations/${reservationId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status: 'cancelled' })
  });
  this.toast(res.message, 'success');
  await this.refreshAllData();
  this.renderAll();
}
```

---

### 🔹 2. `AIR-52`: [BE] Fiyat Hesaplama Motoru, Ödeme Simülasyonu ve Geçmişi API'si — **(Ahmet Kayra Altıparmak (AA))**
* **Dosyalar:**
  * `backend/services/pricingAndAvailabilityService.js`
  * `backend/layers/01-data-access-repositories/05-paymentRepository.js`
  * `backend/layers/02-business-logic-services/05-paymentService.js`
  * `backend/layers/03-presentation-controllers/05-paymentController.js`
  * `backend/modules/05-odeme-yonetimi/paymentRoutes.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-52-pricing-engine-and-payment-api
  git add backend/services/pricingAndAvailabilityService.js backend/layers/01-data-access-repositories/05-paymentRepository.js backend/layers/02-business-logic-services/05-paymentService.js backend/layers/03-presentation-controllers/05-paymentController.js backend/modules/05-odeme-yonetimi/paymentRoutes.js
  git commit -m "feat(AIR-52): build dynamic seasonal price calculator, payment gateway simulation and financial ledger API"
  ```
* **Yazılacak Kaynak Kod (`pricingAndAvailabilityService.js` - Dinamik Fiyat Motoru):**
```javascript
// DİNAMİK SEZONLUK FİYAT HESAPLAMA MOTORU (Ahmet Kayra Altıparmak (AA))
let accommodationTotal = 0;
const nightlyBreakdown = requestedDates.map(dateStr => {
  let multiplier = 1.0;
  let seasonLabel = 'Standart Dönem';
  for (const sm of listing.seasonalMultipliers) {
    if (dateStr >= sm.startDate && dateStr <= sm.endDate) {
      multiplier = Number(sm.multiplier) || 1.0;
      seasonLabel = sm.label || 'Özel Sezon';
      break;
    }
  }
  const nightlyRate = Math.round(listing.basePrice * multiplier);
  accommodationTotal += nightlyRate;
  return { date: dateStr, basePrice: listing.basePrice, multiplier, seasonLabel, price: nightlyRate };
});

const cleaningFee = Math.round(listing.cleaningFee);
const serviceFee = Math.round(accommodationTotal * 0.12); // %12 Hizmet Bedeli
const taxAmount = Math.round((accommodationTotal + cleaningFee + serviceFee) * 0.10); // %10 Vergi
const totalPrice = accommodationTotal + cleaningFee + serviceFee + taxAmount;
const hostNetPayout = Math.round((accommodationTotal + cleaningFee) * 0.97); // Ev Sahibi Net Kazanç
```

---

### 🔹 3. `AIR-53`: [FE] Fiyat Döküm Tablosu ve Ödeme Tamamlama/Kart Formu — **(Ahmet Kayar (AK))**
* **Dosya:** `public/js/modules/05-odeme-yonetimi/paymentAndFinanceView.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-53-price-breakdown-and-card-checkout-ui
  git add public/js/modules/05-odeme-yonetimi/paymentAndFinanceView.js
  git commit -m "feat(AIR-53): create dynamic price breakdown table, 3D card checkout form and printable e-invoice modal"
  ```
* **Yazılacak Kaynak Kod (`paymentAndFinanceView.js`):**
```javascript
// MODÜL 5: 3D KREDİ KARTI SİMÜLASYONU VE ÖDEME TAMAMLAMA (Ahmet Kayar (AK))
async submitReservationPayment(form) {
  const fd = new FormData(form);
  const l = this.state.selectedListing;
  const d = this.state.bookingDraft;
  const res = await this.api('/api/reservations', {
    method: 'POST',
    body: JSON.stringify({
      listingId: l.id,
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      adults: d.adults,
      children: d.children,
      guestNote: d.guestNote,
      instantConfirm: fd.get('instantConfirm') === 'on',
      paymentDetails: {
        cardHolder: fd.get('cardHolder'),
        cardNumber: fd.get('cardNumber'),
        expiry: fd.get('expiry'),
        cvv: fd.get('cvv'),
        installments: Number(fd.get('installments') || 1),
        simulateFailure: fd.get('simulateFailure') === 'on'
      }
    })
  });
  this.closeModal();
  this.toast(res.message, 'success');
  await this.refreshAllData();
  this.navigate('trips');
}
```

---

### 🔹 4. `AIR-54`: [BE] Yorum Yazma, Puanlama ve Görüntüleme API'leri — **(Ahmet Uysal (AU))**
* **Dosyalar:**
  * `backend/layers/01-data-access-repositories/06-reviewRepository.js`
  * `backend/layers/02-business-logic-services/06-reviewService.js`
  * `backend/layers/03-presentation-controllers/06-reviewController.js`
  * `backend/modules/06-degerlendirme-ve-yorum/reviewRoutes.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-54-reviews-and-ratings-api
  git add backend/layers/01-data-access-repositories/06-reviewRepository.js backend/layers/02-business-logic-services/06-reviewService.js backend/layers/03-presentation-controllers/06-reviewController.js backend/modules/06-degerlendirme-ve-yorum/reviewRoutes.js
  git commit -m "feat(AIR-54): implement completed-stay review validation, 3-criteria rating calculation and reporting API"
  ```
* **Yazılacak Kaynak Kod (`06-reviewService.js`):**
```javascript
// MODÜL 6: YORUM VE 3 KRİTERLİ PUANLAMA SERVİSİ (Ahmet Uysal (AU))
submitReview(authUser, body) {
  const { reservationId, cleanlinessRating, locationRating, communicationRating, comment } = body;
  const resRow = reservationRepository.findById(reservationId);
  if (!resRow || resRow.status !== 'completed') {
    return { status: 400, data: { error: 'Yalnızca konaklaması TAMAMLANAN (completed) rezervasyonlar için puan ve yorum girilebilir.' } };
  }
  const cRate = Math.min(5, Math.max(1, Number(cleanlinessRating) || 5));
  const lRate = Math.min(5, Math.max(1, Number(locationRating) || 5));
  const comRate = Math.min(5, Math.max(1, Number(communicationRating) || 5));
  const overall = Number(((cRate + lRate + comRate) / 3).toFixed(1));

  reviewRepository.createReview({
    reservationId: resRow.id,
    listingId: resRow.listing_id,
    guestId: authUser.id,
    cleanlinessRating: cRate,
    locationRating: lRate,
    communicationRating: comRate,
    overallRating: overall,
    comment: comment.trim(),
    createdAt: new Date().toISOString()
  });
  return { status: 201, data: { message: 'Değerlendirmeniz ve puanlarınız başarıyla yayınlandı!' } };
}
```

---

### 🔹 5. `AIR-55`: [FE] Puanlama/Yorum Yapma Modalı ve İlan Yorum Akışı — **(Ali Önder Biçer (AB))**
* **Dosya:** `public/js/modules/06-degerlendirme-ve-yorum/reviewModalView.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-55-review-modal-and-ratings-ui
  git add public/js/modules/06-degerlendirme-ve-yorum/reviewModalView.js
  git commit -m "feat(AIR-55): build 3-criteria star rating modal and weighted review feed on listing detail page"
  ```
* **Yazılacak Kaynak Kod (`reviewModalView.js`):**
```javascript
// MODÜL 6: PUANLAMA VE YORUM YAPMA MODALI (Ali Önder Biçer (AB))
async submitReview(form, reservationId, listingId) {
  const fd = new FormData(form);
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
  this.navigate('listing-detail', listingId);
}
```

---
---

# 📅 4. HAFTA: AIR Sprint 4 — Etkileşim, Favoriler ve Admin Yönetim Merkezi

## 🖥️ 4. Haftada Sitenin Genel Görünümü Nasıldır? (Final Tam Sürüm)
4. Haftanın sonunda sistemdeki **9 ana modülün tamamı** aktifleşir:
- Üst menüye **`❤️ Favorilerim (`AIR-22`/`29`)`** ve **`💬 Mesajlar (`AIR-56`/`57`)`** sekmeleri eklenir.
- Ana siteden tamamen bağımsız ve gizli olan **`admin.html` (`/yonetim-paneli` — `AIR-23`/`31`)** Yönetim ve Moderasyon Merkezi devreye girer.

---

## 👨‍💻 4. Hafta Görevleri ve Yazılacak Kaynak Kodlar

### 🔹 1. `AIR-56`: [BE] Misafir - Ev Sahibi Mesajlaşma Altyapısı ve Sohbet Geçmişi API'si — **(Ahmet Uysal (AU))**
* **Dosyalar:**
  * `backend/layers/01-data-access-repositories/07-messageRepository.js`
  * `backend/layers/02-business-logic-services/07-messageService.js`
  * `backend/layers/03-presentation-controllers/07-messageController.js`
  * `backend/modules/07-mesajlasma/messageRoutes.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-56-messaging-and-threads-api
  git add backend/layers/01-data-access-repositories/07-messageRepository.js backend/layers/02-business-logic-services/07-messageService.js backend/layers/03-presentation-controllers/07-messageController.js backend/modules/07-mesajlasma/messageRoutes.js
  git commit -m "feat(AIR-56): implement guest-host messaging repository, chronological thread grouping and archiving API"
  ```
* **Yazılacak Kaynak Kod (`07-messageService.js`):**
```javascript
// MODÜL 7: MİSAFİR ↔ EV SAHİBİ MESAJLAŞMA SERVİSİ (Ahmet Uysal (AU))
sendMessage(authUser, body) {
  const { listingId, receiverId, content } = body;
  const uMin = Math.min(authUser.id, Number(receiverId));
  const uMax = Math.max(authUser.id, Number(receiverId));
  const threadKey = `listing_${listingId}_u_${uMin}_${uMax}`;

  messageRepository.createMessage({
    threadKey,
    listingId: Number(listingId),
    senderId: authUser.id,
    receiverId: Number(receiverId),
    content: String(content).trim(),
    createdAt: new Date().toISOString()
  });
  return { status: 201, data: { message: 'Mesajınız iletildi.', threadKey } };
}
```

---

### 🔹 2. `AIR-57`: [FE] Misafir ↔ Ev Sahibi Canlı Sohbet (Chat) Arayüzü — **(Ali Önder Biçer (AB))**
* **Dosya:** `public/js/modules/07-mesajlasma/messagingView.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-57-live-chat-interface-ui
  git add public/js/modules/07-mesajlasma/messagingView.js
  git commit -m "feat(AIR-57): create guest-host split chat interface, direct inquiry modal and thread archive toggle"
  ```
* **Yazılacak Kaynak Kod (`messagingView.js`):**
```javascript
// MODÜL 7: CANLI SOHBET VE ARŞİVLEME ARAYÜZÜ (Ali Önder Biçer (AB))
async sendThreadMessage(listingId, receiverId) {
  const input = document.getElementById('chatInputBox');
  const content = input ? input.value.trim() : '';
  if (!content) return;
  await this.api('/api/messages', {
    method: 'POST',
    body: JSON.stringify({ listingId, receiverId, content })
  });
  input.value = '';
  await this.loadMessages();
  this.renderAll();
}
```

---

### 🔹 3. `AIR-22` & `AIR-29`: Favoriler Backend API **(Ahmet Uysal (AU))** ve Favorilerim Arayüzü **(Ahmet Kayar (AK))**
* **Dosyalar:**
  * `backend/layers/01-data-access-repositories/08-favoriteRepository.js`
  * `backend/layers/02-business-logic-services/08-favoriteService.js`
  * `backend/layers/03-presentation-controllers/08-favoriteController.js`
  * `backend/modules/08-favoriler/favoriteRoutes.js`
  * `public/js/modules/08-favoriler/favoritesView.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-22-AIR-29-favorites-module
  git add backend/layers/01-data-access-repositories/08-favoriteRepository.js backend/layers/02-business-logic-services/08-favoriteService.js backend/layers/03-presentation-controllers/08-favoriteController.js backend/modules/08-favoriler/favoriteRoutes.js public/js/modules/08-favoriler/favoritesView.js
  git commit -m "feat(AIR-22): implement favorite toggle and user wishlist listing endpoints"
  git commit -m "feat(AIR-29): add interactive heart button on listing cards and build Favorites/Wishlist page"
  ```
* **Yazılacak Kaynak Kod (`08-favoriteService.js` & `favoritesView.js`):**
```javascript
// backend/layers/02-business-logic-services/08-favoriteService.js (Ahmet Uysal (AU))
toggleFavorite(authUser, body) {
  const listingId = Number(body.listingId);
  const existing = favoriteRepository.findByUserAndListing(authUser.id, listingId);
  if (existing) {
    favoriteRepository.removeById(existing.id);
    return { status: 200, data: { favorited: false, message: 'İlan favori listenizden çıkarıldı.' } };
  }
  favoriteRepository.addFavorite({ userId: authUser.id, listingId, note: '', createdAt: new Date().toISOString() });
  return { status: 200, data: { favorited: true, message: 'İlan favori listenize kaydedildi!' } };
}
```

---

### 🔹 4. `AIR-23` & `AIR-31`: Admin Moderasyon/İstatistik API **(Ahmet Uysal (AU))** ve Gizli Admin Paneli UI **(Ali Önder Biçer (AB))**
* **Dosyalar:**
  * `backend/layers/01-data-access-repositories/09-adminRepository.js`
  * `backend/layers/02-business-logic-services/09-adminService.js`
  * `backend/layers/03-presentation-controllers/09-adminController.js`
  * `backend/modules/09-admin-yonetimi/adminRoutes.js`
  * `admin.html` & `public/js/modules/09-admin-yonetimi/adminPortalView.js`
* **Git Commit:**
  ```bash
  git checkout -b feature/AIR-23-AIR-31-admin-moderation-and-dashboard
  git add backend/layers/01-data-access-repositories/09-adminRepository.js backend/layers/02-business-logic-services/09-adminService.js backend/layers/03-presentation-controllers/09-adminController.js backend/modules/09-admin-yonetimi/adminRoutes.js admin.html public/admin.html public/js/modules/09-admin-yonetimi/adminPortalView.js
  git commit -m "feat(AIR-23): implement admin user ban/role control, listing/review moderation and revenue statistics API"
  git commit -m "feat(AIR-31): build isolated admin portal with revenue growth charts and moderation tables"
  ```
* **Yazılacak Kaynak Kod (`09-adminService.js` & `adminPortalView.js`):**
```javascript
// backend/layers/02-business-logic-services/09-adminService.js (Ahmet Uysal (AU))
updateUserByAdmin(targetId, body) {
  const targetUser = userRepository.findById(targetId);
  if (!targetUser) return { status: 404, data: { error: 'Kullanıcı bulunamadı.' } };
  adminRepository.updateUserRoleAndStatus(targetId, {
    role: body.role || targetUser.role,
    status: body.status || targetUser.status
  });
  return { status: 200, data: { message: `${targetUser.name} kullanıcısının yetki/durum bilgileri güncellendi.` } };
}
```
```javascript
// public/js/modules/09-admin-yonetimi/adminPortalView.js (Ali Önder Biçer (AB))
async handleAdminLogin(form) {
  const fd = new FormData(form);
  const res = await app.api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: fd.get('email'),
      password: fd.get('password'),
      expectedRole: 'admin'
    })
  });
  this.state.token = res.token;
  this.state.user = res.user;
  localStorage.setItem('staynova_admin_jwt', res.token);
  await this.loadDashboard();
  this.render();
}
```

---
---

# 🎨 5. SON EKLENEN MODERN UI/UX, TİPOGRAFİ VE ETKİLEŞİM GÜNCELLEMELERİ

Projede kullanıcı deneyimini üst seviyeye taşımak amacıyla aşağıdaki modern arayüz, tipografi ve etkileşim geliştirmeleri uygulanmıştır:

1. **Modern, İnce ve Hafif Yazı Tipi (`Outfit`):**
   * `index.html`, `public/index.html`, `admin.html` ve `public/css/base/variables-and-reset.css` dosyalarında tüm site genelinde Google Fonts **`Outfit` (`wght@300;400;500;600;700`)** yazı tipi ailesine geçilmiştir.
   * Gövde metinleri `font-weight: 300`, buton ve form etiketleri `400`, kart ve sayfa başlıkları `500` ağırlıkta ayarlanarak zarif, ince ve ferah bir görünüm elde edilmiştir.

2. **İlan Oluşturma (`İLAN OLUŞTUR`) — Boş Başlangıç, 81 İl/İlçe ve Canlı Önizleme Kartı:**
   * `public/js/modules/02-ilan-yonetimi/hostAndWizardView.js` içinde başlık sadeleştirilerek emojisiz **`İLAN OLUŞTUR`** yapılmıştır.
   * Yeni ilan oluştururken tüm form alanları (`title`, `propertyType`, `city`, `district`, `basePrice`, kapasiteler, olanaklar ve fotoğraflar) otomatik doldurulmuş gelmek yerine **tamamen boş/seçimsiz** başlar.
   * `public/js/layers/01-config-layer/constants.js` içerisine Türkiye'nin **81 ili ve tüm resmi ilçeleri (`TURKEY_PROVINCES_DISTRICTS`)** eklenmiş; 2. adımda aranabilir modern açılır kartlarla il/ilçe seçimi sağlanmıştır.
   * Sağ sütuna sabit (`sticky`) **Canlı İlan Önizlemesi & Adım Kontrolü Kartı** (`renderWizardLivePreviewHtml`, `updateWizardPreviewDom`) eklenmiştir. Ev sahibi bilgileri girdikçe sağdaki kart canlı olarak dolar ve 5 adımın her biri için tıklanabilir **`Tamam` / `Eksik`** durum satırları gösterir.
   * **Adımlar Arası Anlık Geçiş:** İlan oluşturma sihirbazında "Sonraki Adım →", "← Önceki Adım" ve üst adım sekmeleri arasında gezinirken yumuşak sayfa geçiş animasyonu (`view-transition-enter`) devre dışı bırakılmış; adımların anında, net ve gecikmesiz değişmesi sağlanmıştır.
   * **Sayfadan Ayrılma Teyit Uyarısı (`promptLeaveWizard`):** İlan oluşturma veya düzenleme ekranındayken kullanıcının üst menüye, logoya veya panele tıklayarak yanlışlıkla çıkmasını engellemek için *"İlan oluşturmadan çıkmak istediğinizden emin misiniz?"* onay modali ve tarayıcı sekme kapatma/yenileme (`beforeunload`) koruması eklenmiştir. Bilgiler kaydedildiğinde ise uyarı vermeden doğrudan panele yönlendirilir.
   * **Cihazdan Fotoğraf Yükleme & Estetik `+ İLAN OLUŞTUR` Butonu:** Adım 4'e kullanıcının kendi yerel cihazından (bilgisayar veya telefon) tekli ya da çoklu fotoğraf seçerek galeriye ekleyebileceği `📷 Cihazımdan Fotoğraf Seç / Yükle` alanı eklenmiştir. Ev Sahibi Paneli'ndeki `İLAN OLUŞTUR` butonunun önüne `+` simgesi eklenmiş, rengi daha açık ve canlı mercan-pembe gradyana (`#ff6b8b` → `#ff4b72`) çevrilerek yuvarlatılmış pill hatları ve modern gölge efektiyle estetik hale getirilmiştir.

3. **Keşfet & Arama — Modern Açılır Popover Menüler ve Dinamik İl/İlçe Entegrasyonu:**
   * `public/js/modules/03-arama-ve-filtreleme/exploreAndSearchView.js` içinde klasik `<select>` kutuları yerine **Konum / Bölge**, **Misafir Kapasitesi (`−` / `+` stepper)** ve **Sırala** için modern açılır kartlar (`.custom-popover-menu`) tasarlanmıştır.
   * Ev sahibi herhangi bir il veya ilçede yeni ilan eklediğinde (`getActiveListingCities`, `buildLocationSuggestions`), o il ve ilçe Keşfet sayfasındaki hızlı şehir filtrelerine ve Konum Popover listesine otomatik olarak yansır.

4. **Giriş & Kayıt Portalı — Blurlu Seyahat Poster Kolajı, Sıfır Scroll Kompakt Kart ve Sabit Arka Plan:**
   * `public/js/modules/01-kullanici-yonetimi/authAndProfileView.js` ve `public/css/modules/admin-and-modals.css` içinde arka plana 18 destinasyonluk hafif blurlu (`blur(2.6px)`) ve yarı opak (`opacity: 0.76`) poster kolajı (`.auth-poster-backdrop`) yerleştirilmiştir.
   * Ortadaki kompakt kart (`max-width: 460px`) dikey scroll gerektirmeden ekrana tam oturur.
   * **Giriş Yap ↔ Kayıt Ol** veya **Misafir ↔ Ev Sahibi** geçişlerinde `switchAuthPortalState(role, mode)` yalnızca `#authCardInnerContainer` içeriğini günceller; böylece arka plan resmi hiçbir zaman küçülüp büyümez ve sabit kalır.

5. **Kullanıcı Profili — Sade Başlık, Bilgisayardan Resim Yükleme ve Sadeleştirilmiş Düzen:**
   * `public/js/modules/01-kullanici-yonetimi/authAndProfileView.js` içinde sayfa başlığı yalnızca **`Kullanıcı Profili`** olarak güncellenmiş ve sağ sütundaki JWT & RBAC denetim kutusu tamamen kaldırılmıştır.
   * Profil fotoğrafı için URL kutusu yerine kullanıcının kendi bilgisayarından resim seçip yükleyebileceği **`📷 Bilgisayardan Resim Yükle`** butonu (`onProfileAvatarSelected`) eklenmiştir.

6. **Çift Yönlü Yumuşak Kart Hover Geçişleri, Tıklama Dalgaları ve Sabit StayNova Logosu:**
   * `public/css/modules/search-and-cards.css` içinde `.listing-card` ve `.listing-media img` üzerinde fare ile kartın üstüne gelindiğinde ve çıkıldığında (`cubic-bezier(0.22, 1, 0.36, 1)`) her iki yönde de yumuşak giriş/çıkış animasyonu sağlanmıştır.
   * Tüm buton ve sekme tıklamalarında yumuşak su dalgası (`.click-ripple-wave`) ve sayfa geçiş animasyonu uygulanırken, üst menüdeki **StayNova logosu (`.brand-logo`)** tamamen sabit (`transition: none !important; transform: none !important;`) tutulmuştur.

7. **Favoriler Rozet Sayısı Senkronizasyonu:**
   * Üst menüdeki Favorilerim sekmesi rozet sayısının (`nav-badge`), listede ilan olmamasına rağmen `1` kalması sorunu giderildi. Rozet hesaplaması doğrudan geçerli ve mevcut favori ilanları listesi (`this.state.favorites.length`) ile senkronize edildi; favori listesi boşken rozetin tamamen gizlenmesi sağlandı.

8. **Genişletilmiş Canlı Sohbet Mesaj Çubuğu (`#chatInputBox`):**
   * Canlı mesajlaşma ekranındaki dar ve kısa mesaj yazma çubuğu, tam genişlik (`flex: 1; width: 100%`), 52px yükseklik, yuvarlatılmış hap (pill) formu ve ferah iç dolgu (`padding: 12px 22px`) ile genişletilerek modern bir sohbet deneyimine kavuşturuldu.

9. **Finans & Ödemeler Rol İzolasyonu ve Türkçe Durum Etiketleri:**
   * Misafir olarak giriş yapıldığında, ev sahibinin hakediş tablosu ve diğer misafirlerin bilgileri tamamen gizlenerek yalnızca giriş yapan misafirin kendi ödeme dekontları ve e-faturaları görüntülendi.
   * Ev Sahibi Paneli'ndeki finansal işlem tablosunda yer alan İngilizce durum ifadeleri (`PAID`, `REFUNDED`, `PENDING`, `FAILED`), Türkçe durum rozetlerine (`✅ Ödendi`, `↩️ İade Edildi`, `⏳ Bekliyor`, `✕ Başarısız`) dönüştürüldü.

10. **Giriş Yapmamış Ziyaretçi Navbar Sadeleştirmesi:**
   * Sisteme henüz giriş yapmamış (anonim) ziyaretçilerin üst menüsünde (navbar) yalnızca `🔍 Keşfet & Ara` sekmesi ve `🔐 Giriş / Kayıt Ol` butonu gösterilecek şekilde menü sadeleştirildi.
   * Kişisel sekmeler (`Favorilerim`, `Rezervasyonlarım`, `Ödeme & Faturalar`, `Mesajlar` ve `İlan Yönetimi`) yalnızca kullanıcı oturum açtığında dinamik olarak menüye eklenir. Giriş yapmamış bir kullanıcı bu sayfalara gitmek istediğinde ise doğrudan giriş portalına yönlendirilir.

11. **Sayfa Yenileme (Refresh) Beyaz Ekran ve Giriş Yönlendirme Düzeltmeleri:**
   * Sayfa yenilendiğinde (F5/Reload) arka plan API/yedek motorundaki favoriler rotasında oluşan kapsam hatası ve `init()` zincirinin durarak arayüzün beyaz boş ekranda kalması sorunu giderildi; `init()` akışı `try...catch...finally` mimarisiyle güçlendirilerek her koşulda arayüzün ve menünün eksiksiz render edilmesi garanti altına alındı.
   * Giriş yapıldığında ("Giriş başarılı" bildirimi sonrası) ana sayfaya geçmemesi sorunu çözüldü; oturum doğrulandığı anda `this.navigate(targetView, null, true)` çağrılarak kullanıcı anında ana sayfaya (veya ev sahibi paneline) yönlendirildi, veri senkronizasyonu arka planda güvenle tamamlandı.
   * `apiClientService.js` içerisinde `Promise.allSettled` kullanılarak herhangi bir veri yükleme hatasının diğer modülleri ve tüm sistemi engellemesinin önüne geçildi.

12. **Platformun Küreselleştirilmesi (Global Destinasyonlar) ve Sadeleştirilmiş Arama Menüsü:**
   * Platform Türkiye ile sınırlı kalmayıp küresel bir seyahat & konaklama sistemine dönüştürüldü. Fransa (Paris, Nice, Cannes), İtalya (Roma, Venedik, Floransa, Milano, Amalfi), İspanya (Barselona, Madrid, İbiza, Mayorka), Yunanistan (Santorini, Atina, Mikonos), Japonya (Tokyo, Kyoto, Osaka), ABD (New York, Miami, Los Angeles, San Francisco), BAE (Dubai, Abu Dabi), İngiltere (Londra, Edinburgh), Almanya, İsviçre, Hollanda, Portekiz, Avusturya, Tayland ve Bali gibi dünya çapındaki popüler destinasyonlar sisteme dahil edildi.
   * Kullanıcının talebi doğrultusunda Konum/Bölge arama popover menüsündeki tüm emoji ve logolar (`✨`, `🍑`, `🏘️`, `🏖️` vb. ikon kutuları) tamamen kaldırıldı; sadece şehir/ülke isimleri ve ilçeler/bölgeler modern, ferah ve yalın bir tipografiyle listelendi.

13. **58 İlanlık Zengin Küresel ve Yerel İlan Kataloğu (Dünya Destinasyonları & Türkiye'nin Tüm Bölgeleri):**
   * Kullanıcının talebi doğrultusunda sistemdeki ilan sayısı 15'ten **58 adede** (50-60 aralığı) çıkarıldı.
   * **Seçkin Dünya Destinasyonları (25+ Uluslararası İlan):**
     * **Fransa:** Paris (Le Marais Penthouse), Nice (Promenade des Anglais Deniz Manzaralı Daire), Cannes (Croisette Bulvarı Lüks Rezidans)
     * **İtalya:** Roma (Kolezyum Imperial Suite), Venedik (Büyük Kanal Manzaralı Tarihi Palas), Floransa (Duomo Manzaralı Rönesans Dairesi), Como Gölü (Göl Manzaralı İtalyan Villası), Amalfi Kıyıları (Positano Uçurum Teraslı Taş Villa)
     * **İspanya:** Barselona (Sagrada Familia Manzaralı Eixample Dairesi), Madrid (Gran Via Çatı Katı Rezidans), İbiza (Özel Koy & Sonsuzluk Havuzlu Villa), Mayorka (Palma Katedrali Yakını Akdeniz Taş Evi)
     * **Yunanistan:** Santorini (Oia Kaldera Sonsuzluk Havuzlu Kaya Villa), Mikonos (Küçük Venedik Manzaralı Beyaz Villa), Atina (Akropolis Manzaralı Plaka Çatı Dairesi), Girit (Hanya Venedik Limanı Butik Evi)
     * **BAE & Orta Doğu:** Dubai (Palm Jumeirah Özel Plajlı & Sonsuzluk Havuzlu Ultra Lüks Villa), Abu Dabi (Saadiyat Adası Kültür Bölgesi Rezidansı)
     * **ABD:** New York (Central Park Loft), Miami (South Beach Okyanus Manzaralı Art Deco Penthouse), Los Angeles (Beverly Hills & Hollywood Hills Sonsuzluk Havuzlu Villa), San Francisco (Golden Gate & Körfez Manzaralı Victorian Evi), Honolulu / Hawaii (Waikiki Sahili Okyanus Kıyısı Lüks Resort Daire)
     * **Birleşik Krallık:** Londra (Kensington Georgian Townhouse), Edinburgh (Royal Mile & Edinburgh Kalesi Manzaralı Tarihi Daire)
     * **İsviçre:** Zürih (Göl Manzaralı Tasarım Loft), Zermatt (Matterhorn Manzaralı Şömineli Alpler Dağ Şalesi)
     * **Japonya:** Tokyo (Shinjuku Sky Residence), Kyoto (Gion Tarihi Ahşap Machiya Geleneksel Şehir Evi)
     * **Avrupa & Dünya Geneli:** Amsterdam (Jordaan Kanalı Tarihi Townhouse), Lizbon (Alfama Tagus Nehri Manzaralı Çatı Dairesi), Porto (Douro Nehri & Dom Luis Köprüsü Manzaralı Rezidans), Berlin (Mitte Tasarım Çatı Katı), Hallstatt (Avusturya Göl Manzaralı Alpler Dağ Evi), Bali / Endonezya (Ubud Pirinç Terasları İçi Sonsuzluk Havuzlu Orman Villası), Tayland / Phuket (Phi Phi & Andaman Denizi Manzaralı Lüks Villa), Norveç / Tromsø (Kuzey Işıkları & Fiyort Manzaralı Panoramik Cam Kubbeli Şale)
   * **Türkiye'nin Tüm Coğrafi Bölgeleri (30+ Yerel İlan):**
     * **Ege & Akdeniz:** Antalya (Kaş Çukurbağ Yarımadası Meis Manzaralı Villa Azure), Muğla (Bodrum Yalıkavak Butik Otel, Fethiye Ölüdeniz Kelebekler Vadisi Sonsuzluk Havuzlu Villa, Datça Palamutbükü Taş Ev, Marmaris Bozburun İskeleli Taş Villa), İzmir (Alaçatı Rüzgar Sörfü Co-Living Evi, Urla Bağ Yolu Gurme Taş Konak, Çeşme Ilıca Müstakil Havuzlu Villa), Çanakkale (Bozcaada Rum Mahallesi Butik Taş Evi), Balıkesir (Cunda / Ayvalık Sarımsaklı Taş Konak)
     * **Marmara & Karadeniz:** İstanbul (Galata Kulesi & Boğaz Manzaralı Loft), Sakarya (Sapanca Isıtmalı Havuzlu Şömineli Glamping Dome), Bolu (Abant & Yedigöller Çam Ormanı İçi Şömineli Dağ Evi), Bursa (Uludağ Pist Kenarı Kayak ve Kar Şalesi), Rize (Çamlıhemşin Pokut Yaylası Sis Denizi Dağ Evi), Trabzon (Uzungöl Manzaralı Ahşap Karadeniz Köşkü), Artvin (Borçka Karagöl Tabiat Parkı Kıyısında Üçgen Glamping Evi)
     * **İç, Doğu & Güneydoğu Anadolu:** Nevşehir (Kapadokya Göreme Balon Manzaralı Kaya Mağara Süiti), Mardin (Artuklu Mezopotamya Ovası Manzaralı Tarihi İpek Yolu Taş Konağı), Malatya (Battalgazi Aslantepe Orduzu Kayısı Bahçeleri Havuzlu Villası), Van (Edremit Van Gölü & Süphan Dağı Manzaralı Sahil Butik Oteli), Kars (Sarıkamış Kristal Kar & Sarıçam Ormanları Kış Sporları Şalesi)
   * **Mimari Entegrasyon:**
     * `backend/db.js` içerisindeki `ensureGlobalListings()` fonksiyonu `backend/config/allSampleListings.js` veri setiyle bağlandı; `data/staynova.sqlite` üzerinde 58 ilanın tüm koordinatları, fotoğrafları, fiyatları, iptal politikaları ve olanakları kaydedildi.
     * `public/js/sampleListingsData.js` oluşturuldu ve `public/index.html` ile `public/js/fallback-engine.js`'e bağlandı. Kullanıcı tarayıcıda gezinirken (çevrimiçi veya çevrimdışı) tüm 58 ilan localStorage otomatik senkronizasyonuyla anında listelenir.
     * `public/js/layers/01-config-layer/constants.js` içerisine küresel destinasyonlar (`GLOBAL_WORLD_DESTINATIONS`) ve tüm dünya şehirleri eklendi; `findProvinceObj` fonksiyonu küresel arama ve ilçe eşleştirmeleriyle tam uyumlu hale getirildi.

14. **İlanı Düzenle Buton İsimlendirmesi ve Ödeme & Faturalar Sekmesinde 'Yeni Alım' Gösterimi:**
   * Ev Sahibi Paneli'ndeki mülk tablosu işlem butonunda yer alan `Sihirbazda Düzenle` ifadesi kullanıcı isteği doğrultusunda **`✏️ İlanı Düzenle`** olarak güncellendi.
   * Bir misafir mülk kiralayıp ödemesini tamamladığında ev sahibi için uçtan uca bildirim ve kazanç görünümü sağlandı:
     * **Navbar Bildirim Rozeti:** Üst menüdeki `💳 Ödeme & Faturalar` sekmesine ödemesi yapılmış yeni kiralamaları gösteren anlık sayaç rozeti (`nav-badge`) eklendi.
     * **En Üstte Yeni Alınan Bannerı:** `Ödeme & Faturalar` sayfasına girildiğinde en üstte **`🎉 Yeni Alınan: 1 Yeni Alım`** başlıklı, ödemenin tahsil edildiğini ve net hakedişe eklendiğini gösteren yeşil gradyanlı vurgu kartı yerleştirildi.
     * **İstatistik Kartı:** Sayfadaki finansal özet kartları arasına **`Yeni Alınan Kiralamalar: 1 Yeni Alım`** kartı eklendi.
     * **Yeni Alınan Tahsilatlar Tablosu:** Ev sahibi genel hakediş dökümünün hemen üzerinde **`🎉 Yeni Alınan Rezervasyon ve Tahsilatlar`** tablosu açılarak kiralanan mülk, misafir bilgisi, konaklama tarihleri ve net kazanç dökümü listelendi.
     * **İlan Yönetimi Sayfası Bildirimi:** Ev Sahibi İlan Yönetimi ekranının en üstüne de yeni kiralama alındığında ev sahibini doğrudan ödeme tablosuna götüren bilgilendirici uyarı alanı eklendi.

15. **En Popüler 5 Dünya Şehri Filtre Çubuğu, Konum Popoverında Popüler Yerler Önceliği ve Modern Airbnb Tarzı İnteraktif Tarih Seçici Takvim:**
   * **Üst 'Tümü' Satırında Popüler Şehirler Filtre Çubuğu:** Keşfet arama kahraman bloğunun üstündeki hızlı filtre çubuğunda `Tümü` seçeneğinin hemen yanına kullanıcının talebi doğrultusunda Türkiye'nin ve dünyanın en gözde destinasyonları eklendi: **`[Tümü]`**, **`[İstanbul]`**, **`[Antalya]`**, **`[Muğla]`**, **`[Mardin]`**, **`[Paris]`**, **`[Roma]`**, **`[Tokyo]`**, **`[New York]`**, **`[Dubai]`**.
   * **Konum / Şehir Popover Menüsünde Popüler Yerler Önceliği:** Arama çubuğundaki "Konum / Şehir / Destinasyon" alanına tıklandığında açılan açılır listede en popüler küresel ve yerel yerler (Paris, Roma, Tokyo, New York, Dubai, Londra, Barselona, Santorini, Antalya, İstanbul, Kapadokya, Muğla, İzmir vb.) en başta listelenir. Ardından sistemdeki diğer aktif şehirler ve 81 il alfabetik sırada sunulur. Şehirlerin yanında logo/emoji bulunmaz, temiz tipografi ve ilçe bilgileri yer alır.
   * **Modern Görünümlü Airbnb Tarzı Tarih Seçici Takvim (`datesPopoverMenu`):**
     * İlkel tarayıcı `<input type="date">` alanları (`gg.aa.yyyy`) tamamen kaldırıldı.
     * Giriş veya Çıkış Tarihi alanlarına tıklandığında açılan modern, estetik bir açılır takvim modülü geliştirildi.
     * Takvim üzerinde ay navigasyonu (`‹` `›`), Türkçe ay ve gün başlıkları (`Pzt`, `Sal`...), geçmiş günlerin devre dışı bırakılması, giriş ve çıkış günlerinin StayNova gradyanı ile seçilmesi, seçilen iki tarih arasındaki günlerin yumuşak pembe tonla (`in-range`) vurgulanması ve toplam gece sayısının (`🌙 X Gece`) canlı hesaplanması sağlandı.
     * Giriş tarihi tıklandığında takvim akıllı olarak bir sonraki adım olan çıkış tarihine odaklanır; çıkış tarihi seçildiğinde aralık tamamlanıp filtreler otomatik uygulanır.
     * Takvime `⚡ Bu Hafta Sonu` hızlı seçim kısayolu, `Temizle` ve `✓ Tamam` butonları eklendi.

16. **Modern Akışkan Buton Animasyon Mimarisi (Horizontal Sliding Sweep & Zıplama/Yukarı Kayma Kaldırıldı):**
   * **Yukarı Sıçrama/Kayma Efekti Kaldırıldı (`transform: translateY` Elendi):** Butonların üzerine gelindiğinde (`:hover`) amatörce zıplamasına neden olan `transform: translateY(-1px)` ve `transform: translateY(-2px)` kuralları hem global reset (`variables-and-reset.css`) hem de bileşen düzeyinde (`buttons-forms-modals.css`) tamamen kaldırıldı; butonlar sabit, dengeli ve kararlı konuma kavuşturuldu.
   * **Sağa Kayan Renk Animasyonu (Hover Enter):** `.btn-primary` (İncele & Rezerve Et, Filtrele, Giriş/Kayıt, Mesaj Gönder vb.), `.btn-create-listing` (+ İlan Oluştur), `.btn-danger`, `.btn-dark` ve `.btn-success` butonlarına 90 derecelik yatay lüks gradyan geçişi uygulandı (`background-size: 260% 100%`). Fare butonun üzerine geldiğinde zengin yakut/gül tonlu vurgu rengi buton içinde pürüzsüzce **soldan sağa doğru akarak** (`background-position: 0% 0`) butonu doldurur.
   * **Sola Dönen Orijinal Renk (Hover Exit):** Fare buton üzerinden çekildiğinde akışkan Apple cubic-bezier ivmelenmesi (`cubic-bezier(0.25, 1, 0.5, 1)`) sayesinde renk akışı **sağdan sola doğru geri kayarak** (`background-position: 100% 0`) orijinal ikonik StayNova/Airbnb tonuna kesintisiz geri döner.
   * **Tıklama (Active) Dokunmatik Tepkisi:** Buton tıklandığında modern mikromimari uyarınca hafif içe baskı efekti (`transform: scale(0.98)`) ile profesyonel dokunmatik geribildirim sağlanır.

17. **Navbar Punto Büyütme, Sekmeler Arası Sıfır Kayma (Zero Layout Shift) ve Şeffaf Modern Görünüm (Glassmorphism):**
   * **Büyük Punto Tipografisi:** Navbardaki menü sekmelerinin punto boyutu `0.82rem` (~13px) seviyesinden **`0.95rem` (~15.2px)** seviyesine yükseltildi, iç boşluklar `9px 16px` olarak optimize edildi. Kullanıcı profil adı `0.92rem`, çıkış ve giriş butonları `0.88rem - 0.92rem`, rozetler `0.74rem` olarak net ve son derece okunaklı hale getirildi.
   * **Sekmeler Arası Geçişte Kaymaların Önlenmesi (Zero Layout Shift):**
     * Aktif sekme ile pasif sekme arasındaki `font-weight` farkı (400 -> 500 / 600 -> 700) tamamen eşitlenerek her iki durum için de `font-weight: 600` olarak sabitlendi; böylece harf genişlikleri değişmez, sekmeler sağa/sola tek bir piksel bile oynamaz.
     * Pasif sekmelere `border: 1px solid transparent`, aktif sekmeye `border: 1px solid rgba(255, 56, 92, 0.24)` verilerek kutu modeli (box-model) boyutları sabit tutuldu.
     * Sekmeye tıklandığında oluşan ani küçülme (`transform: scale(0.96)`) engellendi (`transform: none !important`).
     * Sayfalar arası geçişlerde (uzun katalog sayfası ile kısa mesajlar sayfası arasında) Windows dikey kaydırma çubuğunun açılıp kapanmasından kaynaklanan pencere genişliği sıçraması `html { scrollbar-gutter: stable; overflow-y: scroll; }` ile kalıcı olarak giderildi.
   * **Şeffaf Modern Görünüm (Glassmorphic Luxury Overhaul):**
     * **Frosted Glass Navbar:** `.main-header` arka planı `rgba(255, 255, 255, 0.78)` ve `backdrop-filter: blur(20px) saturate(180%)` ile şık, yarı saydam buzlu cam formuna kavuşturuldu.
     * **Yarı Saydam Sekme Hapları (Pills):** Aktif sekme `rgba(255, 56, 92, 0.09)` cam pembesi dolgusu ve `backdrop-filter: blur(8px)` ile parlatıldı; pasif sekmelerde ise `rgba(15, 23, 42, 0.045)` yarı saydam hover uygulandı.
     * **Ortam Gradyanlı Arka Plan:** Tüm sitenin `body` zeminine hafif radial pembe, indigo ve gök mavisi ışık yansımaları (`radial-gradient mesh`) eklendi; saydam kartların ve cam panellerin derinliği belirginleştirildi.
     * **Şeffaf Kart & Panel Mimarisi:** İlan kartları (`.listing-card`), arama motoru gridi (`.search-bar-grid`), kategori hapları (`.cat-pill`), takvim/popover menüleri (`.custom-popover-menu`), mesajlaşma ve panel kartları `rgba(...)` yarı saydam cam dolgular, `backdrop-filter: blur(...)` ve parlak sınır çizgileriyle modernize edildi.

18. **İndirimli Fiyat Sistemi, Özelleştirilebilir Kampanya Notu, Modern Fiyat Kaydırıcısı ve Sayfa Kaydırmada Yüzen Ada Navbar:**
   * **İlan Sihirbazında & Düzenleme Ekranında İndirimli Fiyat ve Kampanya Notu (`AIR-45 / AIR-47`):**
     * İlan oluşturma ve ilanı düzenleme sihirbazının 5. adımına (Fiyatlandırma & Kurallar) asıl gecelik taban fiyatın yanına opsiyonel **`İndirimli Kampanyalı Fiyat (₺)`** ve **`İndirim Açıklaması / Kampanya Notu`** alanları eklendi.
     * İlan sahibi buraya dilediği özel kampanya veya indirim notunu yazabilir (örn: *"Kasım İndirimi"*, *"Kısa Süreli İndirim"*, *"Son 7 Günün En Düşük Fiyatı"* vb.).
     * Canlı önizleme kartında ve ev sahibi ilan yönetim tablosunda indirimli fiyat ve kampanya notu anlık olarak güncellenir.
   * **İlan Kartlarında ve Detay Sayfasında İndirim Gösterimi:**
     * Bir ilanda indirimli fiyat tanımlandığında mülk kartının fotoğrafı üzerine ilk görseldeki tarzda kırmızı şık rozet yerleştirilir: **`📉 ₺2.004 düştü`** (aradaki fark otomatik hesaplanır).
     * Fiyat bloğunda asıl taban fiyat üzeri çizili (`line-through`) gri olarak, indirimli fiyat ise büyük ve vurgulu StayNova kırmızısıyla gösterilir.
     * Fiyatın yanında veya altında küçük fontla **`📉 ₺X düştü`** hap rozeti ve hemen yanında ilan sahibinin yazdığı özel kampanya metni parantez içinde görüntülenir: **`(Kasım İndirimi)`**.
     * İlan detay sayfasındaki rezervasyon kartında ve rezervasyon hesaplama motorunda indirimli fiyat doğrudan gecelik konaklama maliyetine yansıtılır.
   * **Modern ve Şık Maks. Gecelik Aralık Kaydırıcısı (Modern Range Slider Redesign):**
     * İkinci görseldeki ilkel ve amatör tarayıcı varsayılanı scroll bar tamamen elendi.
     * İki tonlu dinamik gradyan izi (`--range-pct` CSS değişkeni ile sürüklenen kısım canlı StayNova gradyanı, kalan kısım yumuşak slate cam rengi), pürüzsüz yuvarlak neon tutamaç (`thumb`), hover ve aktif sürükleme esnasında büyüme ve yumuşak parlama halkası (`ring-glow`) içeren ultra modern bir kaydırıcı (`modern-range-slider`) tasarlandı.
     * Kaydırıcı cam efektli zarif bir hap kapsayıcı (`price-range-control`) içerisine alındı ve sürükleme esnasında sağdaki değer anında pürüzsüzce güncellenir.
   * **Aşağı Kaydırıldığında Yumuşayan ve Hafif Aşağı Sarkarak Takip Eden Yüzen Ada Navbarı (Floating Island Navbar):**
     * Kullanıcı web sitesinde aşağı doğru kaydırdığında navbar üst duvara yapışık kalmak yerine kenarlarından boşluk bırakarak (`width: calc(100% - 48px); max-width: 1400px; margin: 0 auto`), hafif aşağı sarkacak biçimde (`top: 14px`) yumuşak bir animasyonla ekranı takip eder.
     * Kenarları şık bir şekilde yuvarlatılır (`border-radius: 28px`), etrafına zarif yarı saydam cam sınır çizgisi ve lüks derinlik gölgesi (`box-shadow: 0 16px 40px -8px rgba(15, 23, 42, 0.12)`) eklenerek tam bir **yüzen ada (floating island)** formuna bürünür.
     * Sayfa en üste (`scrollY <= 25`) döndüğünde pürüzsüz Apple cubic-bezier geçişiyle (`0.35s cubic-bezier(0.16, 1, 0.3, 1)`) tekrar tam genişliğe ve sıfır köşe yarıçapına geri oturur.

19. **İndirim Kampanya Türü Seçim Listesi, Otomatik "Son 7 Günün En Düşük Fiyatı" Tespiti, Fazla Etiketin Elenmesi, Profil Açılır Menüsü (Dropdown) ve Sabit Yüzen Ada Navbar:**
   * **İndirim Açıklamasında Önceden Tanımlı Seçim Listesi (`<select>`):**
     * İlan sihirbazının 5. adımında serbest metin girişi yerine ev sahibinin tek tıkla seçebileceği zengin kampanya seçenekleri sunuldu (*"Kısa Süreli İndirim"*, *"Kasım İndirimi"*, *"Hafta Sonu İndirimi"*, *"Erken Rezervasyon Fırsatı"*, *"Sezon Sonu İndirimi"*, *"Son Dakika Fırsatı"*, *"Kış İndirimi"*, *"Bahar İndirimi"*, *"Yaz İndirimi"*, *"Özel Kampanya"*, *"Diğer (Özel Kampanya Metni)"*).
   * **"Son 7 Günün En Düşük Fiyatı"nın Sistem Tarafından Otomatik Tespiti:**
     * *"Son 7 günün en düşük indirimi / fiyatı"* seçeneği kullanıcı seçim listesinden çıkarıldı; mülkün aktif indirimli fiyatı bulunduğunda sistemimiz fiyat algoritması üzerinden bunu otomatik saptayarak ilan kartına ve detayına ekler (*"⚡ Son 7 günün en düşük fiyatı • [Seçilen Kampanya]"*).
   * **İlan Kartındaki Fazlalık İkinci İndirim Rozetinin Kaldırılması:**
     * İlan fotoğrafının sol alt köşesinde zaten büyük ve net `📉 ₺X düştü` rozeti bulunduğu için alt fiyat bloğundaki tekrar eden kırmızı buton etiketi elendi. Böylece görseldeki mükerrer 400 TL etiketi kaldırılarak kart sade, şık ve profesyonel bir görünüme kavuşturuldu.
   * **Navbardaki Ayrı "Çıkış Yap" Butonunun Kaldırılması ve Profil Tıklamasında Açılan 2 Maddeli Şık Menü:**
     * Üst gezinme çubuğundaki kaba, ayrı duran `[🚪 Çıkış Yap]` butonu tamamen kaldırıldı.
     * Kullanıcı profil çipine (`.user-chip`) tıklandığında hemen altında şık, buzlu cam efektli (`backdrop-filter: blur`) ve açılış animasyonlu bir menü açılır:
       1. **`⚙️ Hesap Ayarları`** (Kullanıcı profil sayfasına götürür)
       2. **`🚪 Çıkış Yap`** (Oturumu güvenle sonlandırır)
     * Dışarıya tıklandığında menü otomatik olarak kapanır.
   * **Navbarın Sayfa Aşağı Kaydırılırken Her Koşulda Kullanıcıyla Birlikte Gelmesi ve Yüzen Ada Formunu Koruması:**
     * `position: sticky`'nin bazı tarayıcılarda `overflow` bağlamından ötürü takılması sorunu `position: fixed; left: 0; right: 0;` mimarisine geçilerek kalıcı olarak çözüldü.
     * Sayfa kaydırıldığında (`scrollTop > 20`) navbar yumuşakça 14px aşağı sarkarak, yanlardan 24px boşluk bırakarak ve köşeleri 28px yuvarlanarak yüzen ada formunda ekranı kesintisiz takip eder; sayfa en üstteyken tam genişlikte kalır.

20. **Minimalist Navbar Avatar Butonu, Profil Menüsü İsim & Rol Gösterimi ve Bildirim Sayaçları (1, 2, 3...) Sistemi:**
   * **Navbarda Sadece Profil Fotoğrafı Gösterimi (`.user-avatar-btn`):**
     * Üst gezinme çubuğundaki isim ("Ahmet") ve rol çipi ("EV SAHİBİ") kaldırılarak yalnızca kullanıcının dairesel profil fotoğrafı (avatar) yerleştirildi.
     * Fotoğraf zarif 1.5px yarı saydam sınır, hafif gölge ve hover anında büyüme efektiyle (`scale(1.06)`) minimalist ve modern bir forma kavuşturuldu.
   * **Profil Tıklandığında Açılan Menüde İsim ve Rol Rozeti:**
     * Profil fotoğrafına tıklandığında açılan menünün en üst başlığında kullanıcının adı soyadı ve hemen yanında rol rozeti (**`Ahmet Kayar`** `[EV SAHİBİ]` veya `[MİSAFİR]`) ile e-posta adresi gösterilir.
   * **Yeni Mesaj ve Ödeme Alımlarında Navbar Bildirim Sayaçları (1, 2, 3...) & Otomatik Yönlendirme:**
     * **Sekme Bildirim Rozetleri:** Yeni bir mesaj geldiğinde `💬 Mesajlar` sekmesinde `1, 2, 3...` sayısı; yeni bir rezervasyon veya ödeme alındığında `💳 Ödeme & Faturalar` sekmesinde `1, 2, 3...` sayısı parlak kırmızı hap rozeti olarak görünür.
     * **Avatar Üzeri Bildirim Rozeti:** Kullanıcı avatarının sağ üst köşesinde toplam okunmamış bildirim adedini gösteren animasyonlu sayaç rozeti (`.avatar-badge-dot`) yer alır.
     * **Açılır Menü Bildirim Kısayolları:** Profil fotoğrafına tıklandığında açılan menü içerisinde *"Yeni Alınan Ödemeler"* ve *"Yeni Mesajlar"* bildirim butonları listelenir.
     * **Tıklamayla O Sekmeye Gitme ve Sayaç Sıfırlama:** Kullanıcı gerek sekmeye gerekse bildirim butonuna tıkladığı anda doğrudan ilgili sekmeye gider; mesaja girildiğinde mesajlar okunmuş olarak işaretlenir ve bildirim sayacı güncellenir.

21. **Boş Sayfa Rendering Hatasının Giderilmesi ve Tüm Sekmelerde Eksiksiz Hata Koruması:**
   * **Kök Neden Tespiti:**
     * `routerAndLayoutController.js` içerisinde üst menü render edilirken `financeBadge` değişkeninin blok kapsamında (`let`) tanımlanması ve sonrasında dışarıdan çağrılması sonucu tarayıcıda oluşan `ReferenceError: financeBadge is not defined` istisnası giderildi.
     * Bu istisna sebebiyle `renderHeader()` fonksiyonu yarıda kesilip `renderAll()` duruyor ve `#appRoot` boş (beyaz sayfa) kalıyordu.
   * **Uygulanan Düzeltmeler:**
     * `financeBadge` değişkeni `renderHeader` kök kapsamına alınarak güvenli başlatıldı.
     * `scrollTop` ve `window.scrollY` kontrolleri `null`/`undefined` değerlerine karşı korumalı hale getirildi.
     * `stateStore.js` dosyasında `window.app` referansı global erişime garanti edildi (`var app = window.app = window.app || { ... }`).
     * `messagingView.js` içerisinde kullanıcı avatarı, muhatap nesnesi (`counterpart`) ve son mesaj tarihleri eksik veri ihtimaline karşı tamamen korumalı fallback değerlerle sarıldı.
     * Tüm görünümler (`explore`, `favorites`, `trips`, `finance`, `messages`, `host`, `profile`) Ziyaretçi, Misafir ve Ev Sahibi rolleriyle test edilerek 0 hata ile eksiksiz render edildiği doğrulandı.

22. **Ev Sahibi Rolünde Navbar Profil Avatarının Kenardan Taşma Sorununun Giderilmesi:**
   * **Kök Neden:** Ev sahibi rolünde 6 adet sekme ve 4 adet rozet bulunması sebebiyle, sabit yüzen ada navbarın (`.main-header.scrolled`) 1366px ve 1400px altı laptop ekranlarında yatay genişliğinin yetersiz kalması ve profil avatar butonunun (`.user-avatar-btn`) yuvarlatılmış hap sınırından dışarı taşması.
   * **Uygulanan Çözüm:**
     * `.main-header.scrolled` genişliği `calc(100% - 32px)` ve `max-width: 1480px` seviyesine çıkarıldı, iç kenar boşlukları optimize edildi (`padding: 8px 24px 8px 20px`).
     * Sekme iç boşlukları ve tipografisi (`.nav-tab`) orantılı optimize edilerek (`0.89rem`, `padding: 7px 11px`, `gap: 4px`) yatayda 115px'in üzerinde net ferahlık kazanıldı.
     * Profil avatarı (`.user-avatar-btn`) 40px kompakt ve dengeli boyuta getirilerek sağ iç kenardan 4px güvenlik payı bırakıldı.
     * 1380px ve altı ekranlar için logo alt yazısının gizlenmesi (`.brand-subtitle`) ve sekmelerin otomatik esnemesiyle her ekran boyutunda profil fotoğrafının hap sınırları içinde konforlu ve şık durması sağlandı.

23. **Geçmiş Günlerin Randevu/Rezervasyon Takviminde Kilitlenmesi ve Yan Panel Butonunun Yalın Metne Dönüştürülmesi:**
   * **Bugünden Önceki Tarihlerin Kilitlenmesi (Past Dates Lock):**
     * İlan detayındaki interaktif takvimde (`bookingAndTripsView.js`) bugünden önceki günler (`dateStr < todayStr`, örn. bugün 4 Kasım iken 1, 2, 3 Kasım günleri) otomatik olarak saptanarak `.cal-day.past.disabled` sınıfıyla kilitlendi.
     * Görsel olarak grileştirilip üstü çizildi (`text-decoration: line-through; opacity: 0.55; cursor: not-allowed;`), lejanta *"🔒 Gri: Geçmiş Gün (Kilitli)"* maddesi eklendi.
     * Tıklanması durumunda *"Geçmiş bir tarihe randevu veya rezervasyon seçilemez"* uyarısı verilir.
     * Tarih inputlarına `min="${todayStr}"` eklenerek tarayıcı seviyesinde de geçmiş tarih seçimi engellendi. Backend ve mock motorunda da geçmiş tarih hesaplaması korumaya alındı.
   * **"Müsait Tarih Seçiniz" Butonunun Yalın Metne Dönüştürülmesi:**
     * Sağ rezervasyon kartında tarih seçilmediğinde görünen buton kutusu (`<button class="btn btn-outline" disabled>`) kaldırılarak yerine sade, şık ve ortalanmış yalın metin (`<div>Müsait Tarih Seçiniz</div>`) yerleştirildi.

24. **Modern Airbnb Tarzı Detay Tarih Seçici (Datepicker Popover) ve Kayıt Modalı "Telefon & Şifre" Taşma Düzeltmesi:**
   * **Detay Sayfasında Modern Airbnb Tarzı 2 Sütunlu Tarih Seçici Kartı & İnteraktif Popover Takvim:**
     * İlan detay sayfasındaki (`bookingAndTripsView.js`) ilkel tarayıcı varsayılanı `<input type="date">` kutucukları tamamen kaldırıldı.
     * Yerine ana sayfadaki modern Airbnb arama çubuğu deneyimini birebir sunan iki sütunlu etkileşimli tarih kartı (`.detail-date-picker-card`) entegre edildi.
     * Kart üzerinde **GİRİŞ** ve **ÇIKIŞ** sekmeleri yer alır; seçilen tarihler şık Türkçe formatla (örn: *4 Kas 2026*, *6 Kas 2026*) ve gece sayısı hapı (*2 Gece*) ile gösterilir.
     * Tıklandığında sayfanın üzerine zarifçe açılan interaktif popover takvim penceresi (`#detailDatesPopoverMenu`) açılır. Kullanıcı buradan ay geçişleri yapabilir, bugünden önceki kilitli günleri ve dolu günleri görüp tek tıkla giriş veya çıkış tarihini belirleyebilir.
     * Dışarı tıklandığında popover menü otomatik olarak kapanır ve rezervasyon tutarı anında canlı hesaplanır.
   * **Kayıt Modalında Telefon ve Şifre Barlarının Sağa Kayma / Görünmeme Hatasının Giderilmesi:**
     * **Kök Neden:** CSS Grid yapısında grid öğelerinin varsayılan `min-width: auto` (min-content) davranışı nedeniyle, tarayıcı input elemanları kartın iç genişliğini aşmakta ve modal gövdesindeki `overflow: hidden` kuralı sağ sütunda yer alan *"Telefon"* ve *"Şifre"* inputlarının sağ kenarlarını kesip görünmez kılmaktaydı.
     * **Uygulanan Çözüm:** `buttons-forms-modals.css` ve `authAndProfileView.js` dosyalarında `.form-grid`, `.form-group` ve `.form-control` sınıflarına `min-width: 0; box-sizing: border-box; width: 100%;` tanımlandı.
     * Modal iç kart genişliği (`#authCardInnerContainer`) `max-width: 480px; width: 100%;` olarak optimize edilerek form elemanlarının hiçbir kırpılma, kayma veya taşma olmadan kart içine kusursuzca oturması sağlandı.

25. **Kademeli Bilgi Sunumu (Progressive Disclosure) ve Site Genelinde Bilişsel Yük / Arayüz Sadeleştirmesi:**
   * **Ana Sayfa Başlığı ve Arama Çubuğu Sadeleştirmesi (`exploreAndSearchView.js`):**
     * Göz yoran uzun kurumsal paragraflar kaldırılarak *"Bir sonraki kaçamağını keşfet"* karşılama başlığına geçildi.
     * Arama çubuğu etiketleri kısa ve yalın hale getirildi (*Nereye*, *Giriş*, *Çıkış*, *Kişi Sayısı*).
   * **Tek Butonda Birleştirilmiş Filtreler Popover Menüsü (`#filtersPopoverMenu`):**
     * Ana sayfada sürekli açık duran 10 adet olanak çipi ve fiyat kaydırıcısı kaldırılarak şık bir **`🎛️ Filtreler`** açılır penceresi içerisine alındı; aktif filtre bulunduğunda buton üzerinde sayaç rozeti gösterilir.
   * **Görsel Odaklı Minimalist İlan Kartları (`renderListingCard`):**
     * Kart üzerindeki kalabalık olanak etiketleri ve *"İncele & Rezerve Et"* butonu kaldırıldı; kartın tamamı tıklanabilir hale getirildi ve yalnızca fotoğraf, bölge/puan, kısa özet (`X oda · Y yatak`) ve gecelik fiyat bırakıldı.
   * **İlan Detay Sayfası & Navbar Rozet Sadeleştirmesi (`bookingAndTripsView.js`, `routerAndLayoutController.js`):**
     * Detay sayfasındaki teknik çarpan formülleri ve uzun takvim açıklamaları temizlendi; yerine ikonlu 3 öne çıkan özellik (*Kendi kendine kolay giriş*, *Harika konum*, *İptal imkanı*) eklendi.
     * Üst menüde sabit duran favori/rezervasyon sayaçları kaldırılarak rozetlerin yalnızca yeni/okunmamış bildirimlerde görünmesi ve ilgili sekmeye girildiğinde sıfırlanması sağlandı.

26. **Mesajlar Sayfası Tam Ekran Arka Plan Resmi ve Ön Yükleme (Preload) Optimizasyonu:**
   * Mesajlar ekranında arka plan görselinin kenarlarda beyaz boşluk bırakmadan tüm ekranı (`100vw × 100vh`, `position: fixed; inset: 0; background-size: cover`) kaplaması sağlandı.
   * Mesajlara girildiğinde arka plan resminin önce yarım sonra tam yüklenmesi (kademeli yükleme) sorununu çözmek için `index.html` içine `<link rel="preload" as="image" ...>` ve `stateStore.js` içine uygulama açılışında çalışan `new Image()` ön bellekleme (preloading) mekanizması eklendi.

27. **Admin Paneli Türkçe Durum Etiketleri, Kompakt Emojisiz Navbar Sekmeleri ve Modern Müsaitlik Takvimi Renk Uyumu:**
   * **Admin Paneli Türkçeleştirme (`adminPortalView.js`, `admin-portal.js`):** Admin tablolarındaki İngilizce rol ve durum ifadeleri (`ACTIVE`, `PENDING_APPROVAL`, `GUEST`, `HOST`, `CONFIRMED`, `COMPLETED` vb.) tamamen Türkçeye çevrildi (`YAYINDA (AKTİF)`, `MODERASYON ONAYI`, `REDDEDİLDİ (YAYINDAN ÇIKARTILDI)`, `MİSAFİR`, `EV SAHİBİ`, `ASKIYA ALINDI`, `ENGELLENDİ`, `✓ ONAYLANDI`, `✓ TAMAMLANDI`).
   * **Admin Navbarında 4 Yönetim Bölümünün Ayrı Sekmeler Halinde Gösterimi:** Sayfada sürekli aşağı kaydırma zorunluluğunu ortadan kaldırmak için Admin üst menüsüne emojisiz ve tek satıra tam sığan (`Tümü`, `Kullanıcı Yönetimi`, `İlan Moderasyonu`, `Rezervasyon Denetimi`, `Yorum & Şikayet`) sekmeleri eklendi.
   * **Modern Müsaitlik Takvimi Renk Uyumu (`detail-calendar-payment.css`, `bookingAndTripsView.js`):** İlan detay sayfasındaki müsaitlik takvimi modern zümrüt yeşili (`Müsait`), StayNova mercan-pembe gradyanı (`Seçili`) ve yumuşak taş/kehribar (`Dolu / Geçmiş`) renk paletiyle yenilendi.

28. **İlan Moderasyonu (`Moderasyon Onayı`, Seçmeli Red Sebebi Modalı) ve Kullanıcı Hesap Denetimi (`Askıya Al` Gerekçesi, `Engelle` & Yeniden Kayıt Zorunluluğu):**
   * **Yeni İlanların Moderasyon Onayına Düşmesi (`02-listingService.js`, `hostAndWizardView.js`, `fallback-engine.js`):** Ev sahibi yeni bir ilan oluşturup onayladığında ilan doğrudan yayına girmek yerine **`⏳ Moderasyon Onayı` (`pending_approval`)** durumuna alınır.
   * **Admin İlan Onaylama / Seçmeli Gerekçeyle Reddetme (`openRejectListingModal`):** Admin panelindeki **2. İlan Moderasyonu** tablosunda yönetici ilanı onaylayarak yayına alabilir veya **`✕ Reddet / Yayından Çıkart`** butonuna tıkladığında açılan hazır gerekçe listesinden bir sebep seçerek ilanı yayından çıkartabilir. Seçilen gerekçe ev sahibinin İlan Yönetimi tablosunda (`⚠️ Yayından Çıkartılma / Red Gerekçesi`) doğrudan gösterilir.
   * **Kullanıcı Hesap Denetimi (`01-userService.js`, `openSuspendUserModal`):**
     * **Aktif (`active`):** Kullanıcı sorunsuz giriş yapabilir.
     * **Askıya Al (`suspended`):** Yönetici listeden askıya alma gerekçesi seçer; kullanıcı giriş yapmaya çalıştığında *"Hesabınız askıya alınmıştır. Gerekçe: ..."* uyarısı gösterilir ve girişi engellenir.
     * **Engelle (`banned`):** Kullanıcının girişi tamamen kapatılır ve sisteme tekrar erişebilmesi için yeniden kayıt olması zorunlu kılınır (yeniden kayıt olduğunda eski engelli kayıt temizlenerek yeni aktif hesap oluşturulur).

29. **Tarayıcı İleri/Geri (`<` `>`) Sayfa Geçmişi Yönetimi ve Giriş/Çıkış Sonrası Animasyonlu Anasayfa Yönlendirmesi:**
   * **Tarayıcı İleri / Geri Buton Desteği (`routerAndLayoutController.js`, `adminPortalView.js`):** `window.history.pushState`, `replaceState` ve `popstate` olay dinleyicileriyle sitede gezinirken (`#explore`, `#listing-detail/:id`, `#trips`, `#finance`, `#messages`, `#host`, `#wizard`, `#profile`, `#auth`) tarayıcının sol üstteki **Geri (`<`)** ve **İleri (`>`)** tuşlarıyla önceki ve sonraki sayfalara kesintisiz geçiş sağlandı.
   * **Giriş ve Çıkış Sonrası Animasyonlu Anasayfa Geçişi (`triggerAuthHomeRedirect`, `variables-and-reset.css`):** Kullanıcı sisteme giriş yaptığında, kayıt olduğunda veya çıkış yaptığında şık bir karşılama/veda animasyonu (`auth-redirect-overlay`) eşliğinde otomatik olarak anasayfaya (`Keşfet`) yönlendirilir.

30. **Konaklamayı Tamamla Yetkisinin Yalnızca Ev Sahibine Verilmesi ve Admin Panelinde Otomatik İşaretleme / Canlı Senkronizasyon:**
   * **Misafir Görünümünden Kaldırma (`bookingAndTripsView.js`, `04-reservationService.js`):** Misafirin `Seyahatlerim` kartlarındaki `🏁 Konaklamayı Tamamla` butonu kaldırıldı; konaklamayı tamamlama yetkisi yalnızca **Ev Sahibi** (ve **Admin**) rolüne tanımlandı.
   * **Admin Panelinde Otomatik `✓ Tamamlandı` İşaretlemesi ve Sekmeler Arası Senkronizasyon (`adminPortalView.js`, `apiClientService.js`):** Ev sahibi `🏁 Konaklamayı Tamamla` butonuna tıkladığında Admin panelindeki **3. Rezervasyon Denetimi** tablosunda ilgili rezervasyon hem **Durum** sütununda **`✓ TAMAMLANDI`** hem de **Yönetici Müdahalesi** sütununda yeşil **`✓ Tamamlandı`** rozetiyle otomatik olarak işaretlenir (`storage`, `focus` ve `visibilitychange` dinleyicileriyle sayfa yenilemeye gerek kalmadan anında güncellenir).

31. **`+ YENİ REZERVASYON` Buton Tasarımı, Ev Sahibi `Kazanç ve Ödemeler` Hızlı Sekme Butonları, Okunabilir SQL/JSON Veritabanı Dökümleri ve StayNova Sekme Logosu (Favicon):**
   * **`+ YENİ REZERVASYON` Butonu (`bookingAndTripsView.js`):** `Rezervasyonlarım` sayfasındaki yeni rezervasyon butonu, `.btn-create-listing` ve `.btn-create-plus` sınıflarıyla Ev Sahibi panelindeki **`+ İLAN OLUŞTUR`** butonuyla birebir aynı boyutta ve tasarımda olacak şekilde eşitlendi.
   * **Ev Sahibi `Kazanç ve Ödemeler` Sekme Butonları (`paymentAndFinanceView.js`):** Ev sahibi ödeme sayfasında aşağı kaydırma zorunluluğunu kaldırmak için **Kazanç ve Ödemeler** başlığının yanına **`Mülk Gelirleri ve Hakedişler`** ve **`Kendi Konaklama Ödemelerim`** geçiş butonları (`setFinanceTab`) eklendi.
   * **Okunabilir Veritabanı Dosyaları (`backend/db.js`, `data/staynova_veritabani.sql`, `data/staynova_veritabani.json`):** İkili (binary) `data/staynova.sqlite` veritabanına ek olarak VS Code içinde doğrudan metin olarak açılıp incelenebilen standart SQL şema/veri dosyası (`staynova_veritabani.sql`) ve JSON tablo dökümü (`staynova_veritabani.json`) oluşturuldu.
   * **Tarayıcı Sekme Logosu / Favicon (`public/favicon.svg`, `index.html`, `admin.html`):** Tarayıcı sekmesinde StayNova'nın mercan-pembe gradyanlı **`✦`** logosunun görünmesi sağlandı.

32. **Sağ Altta Modern `Yukarı Çık` (Back-to-Top) Ok Butonu ve Profil Resminin Solunda `Açık Mod / Karanlık Mod` Tema Değiştirme Sistemi:**
   * **Sağ Alt Yüzen `Yukarı Çık` Ok Butonu (`.scroll-top-btn`, `ensureScrollTopButton`, `scrollToTop`):** Sayfada aşağı doğru kaydırıldıkça (`scrollY > 220`) sağ alt köşede yumuşak bir yay (spring) animasyonuyla beliren, StayNova mercan-pembe gradyanlı ve yukarı ok SVG ikonlu modern bir buton eklendi. Kullanıcı tıkladığında sayfa pürüzsüz bir şekilde (`behavior: 'smooth'`) en üste çıkar; bildirim kutularının (`.toast-container`) butonla çakışmaması için konumları yukarı alındı.
   * **Profil Resminin Hemen Solunda Tema Değiştirme Seçeneği (`.theme-toggle-btn`, `toggleTheme`, `applyTheme`):** Üst menüde (`#headerUserArea`) profil fotoğrafının (`.user-menu-wrapper`) hemen soluna tek tıkla **Karanlık Mod (`🌙`)** ve **Açık Mod (`☀️`)** arasında sağ altta bildirim (`toast`) çıkartmadan sessiz ve anlık geçiş sağlayan modern hap buton eklendi; kullanıcı tercihi `localStorage` (`staynova_theme`) üzerinde kalıcı hale getirildi.
   * **Karanlık Modda Tam Renk Uyumu ve Takvim / Tarih Seçici Kontrastı (`html[data-theme="dark"]`, `search-and-cards.css`, `detail-calendar-payment.css`):** Karanlık modda tüm başlıklar, metinler, ilan kartları, arama çubuğu, açılır popover menüler, müsaitlik takvimleri (`.popover-cal-day`, `.cal-day`), detay `GİRİŞ / ÇIKIŞ` tarih kartı (`#detailDatePickerCard`), tablolar, form girdileri, modallar ve mesajlaşma ekranı yüksek kontrastlı koyu arduvaz (`#0b1120` / `#0f172a` / `#1e293b`) paletiyle uyumlu ve net okunaklı olacak şekilde yapılandırıldı.

33. **Arama Çubuğunda Yalnızca `🔍 Ara` Butonuyla Filtreleme, Siteye Özel Modern Kaydırma Çubuğu (Custom Scrollbar) ve Tam Mobil Uyumlu (Responsive) Tasarım:**
   * **Arama Çubuğunda Yalnızca `🔍 Ara` Butonuna Tıklandığında Filtreleme (`exploreAndSearchView.js`, `apiClientService.js`):** Arama çubuğunda **Yer** (`selectLocationSuggestion`, `QuickCityFilter`), **Giriş / Çıkış** tarihleri (`onCalendarDayClick`, `confirmDatePicker`, `setWeekendDatesShortcut`) veya **Kişiler** (`changeGuestCount`) seçildiğinde ilanların anında filtrelenmesi engellendi; girilen bilgiler önce arama çubuğuna yerleşir ve yalnızca **`🔍 Ara`** (`applyFilters` / `appliedSearchBar`) butonuna tıklandığında sonuçlar filtrelenir.
   * **Siteye Yakışır Özel Kaydırma Çubuğu / Custom Scrollbar (`variables-and-reset.css`):** Tarayıcının varsayılan kaba gri kaydırma çubuğu ve alt/üst ok (`▲` / `▼`) butonları (`::-webkit-scrollbar-button { display: none; }`) kaldırıldı; yerine hem Açık Modda hem de Karanlık Modda StayNova mercan-pembe gradyanlı (`#ff385c` → `#e11d48`), yuvarlatılmış hap tasarımlı modern kaydırma çubuğu (`::-webkit-scrollbar-thumb`) eklendi.
   * **Mobil ve Tablet Görünüm İçin Tam Responsive Tasarım & 3 Çizgili Hamburger Menü (`header-and-navigation.css`, `routerAndLayoutController.js`, `detail-calendar-payment.css`, `adminPortalView.js`):** `960px`, `768px` ve `480px` altı ekranlarda navbar tek satırlı kompakt yapısını korur; sağ üstte yer alan **alt alta 3 çizgili hamburger menü butonuna (`.mobile-nav-toggle-btn`)** tıklandığında (`toggleMobileNav`) navbar menü başlıkları dikey açılır liste olarak ekrana gelir ve herhangi bir menü başlığına tıklandığında (`navigate` / `closeMobileNav`) veya menü dışına dokunulduğunda otomatik olarak kapanır. Ayrıca dikey hizalanan mobil arama çubuğu, ekran dışına taşmayan sabit alt/merkez popover pencereleri, tek sütunlu ilan/detay/profil/sihirbaz kartları, mobil boyuta uyarlanmış 7 sütunlu müsaitlik takvimi ve mobil sohbet ekranı düzenlemeleri tamamlandı.

34. **Site Alt Bilgi ve Telif Hakkı Bölümü (`Site Footer`):**
   * **Alt Kısım (`index.html`, `public/index.html`, `admin.html`, `public/admin.html`, `header-and-navigation.css`):** Hem ana platformun hem de yönetici portalının en altına, Açık Mod ve Karanlık Mod ile tam uyumlu, StayNova logolu **`© 2026 StayNova. Tüm telif hakları saklıdır.`** telif hakkı ibaresi ve *Gizlilik Politikası • Kullanım Koşulları • KVKK & Güvenlik* bilgilerini içeren modern alt bilgi (`.site-footer`) bölümü eklendi.

35. **Favorilerim Sayfası Modern & Hafif Opak Manzara Arka Planı (`favorites-scenic-stage`, Glassmorphism):**
   * **Favorilere Özel Şık Arka Plan (`favoritesView.js`, `detail-calendar-payment.css`, `routerAndLayoutController.js`):** `❤️ Favorilerim` sayfasına düz arka plan yerine, favori tatil/konaklama konseptine uygun modern lüks havuzlu villa/tatil köyü görseli (`.favorites-scenic-bg`, `body.favorites-view-active`) ve üzerinde kartların net okunmasını sağlayan hafif opak cam tül katmanı (`.favorites-scenic-veil`) eklendi. Hem Açık Modda hem de Karanlık Modda üst başlık kartı (`.favorites-stage-header`) ve favori ilan kartları buzlu cam (`backdrop-filter: blur`) efektiyle arka plan üzerinde modern bir şekilde süzülür.

36. **Güncel Yorum & Mesaj Verileri, Mesajlar Bölümünde `🗑️ Sohbeti Sil` Butonu ve Zorunlu Moderasyon İzolasyonu:**
   * **Yeni Konaklama Yorumları ve Sohbet Mesajları (`db.js`, `staynova.sqlite`, `fallback-engine.js`):** Veritabanındaki eski yorum ve mesajlar temizlenerek Kaş, Kapadokya, Galata, Sapanca, Bodrum Yalıkavak ve Paris ilanlarına ait 7 yeni değerlendirme ve 5 ayrı sohbet dizisinde 12 güncel mesaj eklendi; SQL ve JSON dökümleri senkronize edildi.
   * **Sohbeti Silme Özelliği (`messagingView.js`, `messageRoutes.js`, `07-messageService.js`, `07-messageRepository.js`):** Mesajlar sayfasında hem sol sohbet listesindeki her kişi adının yanına hızlı silme ikonu (`🗑️`) hem de aktif sohbet başlığında `Sohbeti Arşivle` butonunun yanına onay modallı **`🗑️ Sohbeti Sil`** (`DELETE /api/messages/thread/:threadKey`) butonu eklendi.
   * **Oturum İzolasyonu ve Zorunlu İlan Moderasyonu (`fallback-engine.js`, `02-listingService.js`):** Ana platform ve Admin Portalı oturumları birbirinden tamamen izole edilerek yeni eklenen her ilanın ev sahibinin tablosunun en üstüne **`⏳ Moderasyon Onayı`** durumuyla düşmesi ve yalnızca yönetici onayıyla yayına girmesi garanti altına alındı.

37. **Vercel Canlı Yayın Yapılandırması ve Klasör Bazlı Ekip Dokümantasyonu:**
   * **Vercel Canlı Yayın (`vercel.json`, `apiClientService.js`, `fallback-engine.js`):** `public/` dizinini yayınlayan ve `/yonetim-paneli` → `/admin.html` yönlendirmesini içeren `vercel.json` yapılandırması ile statik barındırmada sıfır hata ile çalışan yerel yedek motoru algılaması eklendi.
   * **Klasör İçi `README.md` Dosyaları:** `data/`, `backend/`, `backend/layers/`, `backend/modules/`, `public/`, `public/css/`, `public/js/layers/` ve `public/js/modules/` klasörlerinin her birine görev açıklaması ve sorumlu ekip üyesi bilgilerini içeren ayrı `README.md` dosyaları eklendi.

---

<div align="center">
  <strong>✦ StayNova — Otel & Airbnb Rezervasyon Takip Sistemi</strong><br/>
  <sub>© 2026 StayNova. Tüm telif hakları saklıdır. | Gizlilik Politikası • Kullanım Koşulları • KVKK & Güvenlik</sub>
</div>

