# ⚙️ `backend/` — Arka Yüz (N-Tier Katmanlı Mimari)

**Sorumlu Ekip Üyeleri:** **Ahmet Kayra Altıparmak (AA)** & **Ahmet Uysal (AU)**

Bu klasör, Node.js tabanlı sıfır dış bağımlılıklı REST API sunucusunun veritabanı, güvenlik (JWT & RBAC), iş mantığı ve yönlendirme katmanlarını barındırır.

## 📁 Klasör ve Dosya Sorumluluk Dağılımı

| Dosya / Klasör | Açıklama | Jira Görevi | Sorumlu Ekip Üyesi |
| :--- | :--- | :--- | :--- |
| `db.js` | SQLite 3 şeması, ERD başlangıç verileri ve otomatik SQL/JSON döküm motoru | `AIR-44` | **Ahmet Kayra Altıparmak (AA)** |
| `auth.js` | `crypto.scryptSync` parola şifreleme ve `HS256` JWT üretim/doğrulama motoru | `AIR-42` | **Ahmet Kayra Altıparmak (AA)** |
| `middleware/authMiddleware.js` | JWT Bearer doğrulama, JSON gövde ayrıştırma ve RBAC rol koruma katmanı | `AIR-42` | **Ahmet Kayra Altıparmak (AA)** |
| `services/pricingAndAvailabilityService.js` | Çift rezervasyon (double-booking) önleme ve dinamik sezonluk fiyat motoru | `AIR-50`, `AIR-52` | **Ahmet Kayra Altıparmak (AA)** |
| `config/` | Sunucu sabitleri (`constants.js`) ve 58 ilanlık küresel/Türkiye örnek veri seti (`allSampleListings.js`) | `AIR-45`, `AIR-48` | **Ahmet Uysal (AU)** |
| `layers/` | Katman 1 (Repository), Katman 2 (Service) ve Katman 3 (Controller) dosyaları | `AIR-42..56`, `AIR-22`, `AIR-23` | **Ahmet Kayra Altıparmak (AA)** & **Ahmet Uysal (AU)** |
| `modules/` | Katman 4: 9 ana modülün REST API yönlendirici (Route) dosyaları | `AIR-42..56`, `AIR-22`, `AIR-23` | **Ahmet Kayra Altıparmak (AA)** & **Ahmet Uysal (AU)** |
