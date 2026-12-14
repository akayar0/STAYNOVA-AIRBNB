# 🏛️ `backend/layers/` — 3 Katmanlı Backend Çekirdeği

**Sorumlu Ekip Üyeleri:** **Ahmet Kayra Altıparmak (AA)** & **Ahmet Uysal (AU)**

Backend iş akışı temiz kod prensiplerine uygun olarak 3 katmana ayrılmıştır:

1. [`01-data-access-repositories/`](01-data-access-repositories/README.md) — **Katman 1 (Veri Erişim):** Doğrudan SQLite SQL sorguları.
2. [`02-business-logic-services/`](02-business-logic-services/README.md) — **Katman 2 (İş Mantığı):** Doğrulamalar, fiyat/çakışma hesapları, rol yetki kuralları ve moderasyon akışları.
3. [`03-presentation-controllers/`](03-presentation-controllers/README.md) — **Katman 3 (Kontrolcü):** HTTP isteklerini karşılayıp ilgili servislere ileten ve JSON yanıt dönen katman.

## 👥 Modül Bazlı Sahiplik

| Modül Numarası & Adı | Sorumlu Ekip Üyesi | Jira Görevleri |
| :--- | :--- | :--- |
| `01` Kullanıcı Yönetimi (Auth/Profil/RBAC) | **Ahmet Kayra Altıparmak (AA)** | `AIR-42` |
| `02` İlan Yönetimi (CRUD & Moderasyon) | **Ahmet Uysal (AU)** | `AIR-45` |
| `03` Arama ve Filtreleme | **Ahmet Uysal (AU)** | `AIR-48` |
| `04` Rezervasyon Yönetimi (Çakışma Kontrolü) | **Ahmet Kayra Altıparmak (AA)** | `AIR-50` |
| `05` Ödeme, E-Fatura ve İade Yönetimi | **Ahmet Kayra Altıparmak (AA)** | `AIR-52` |
| `06` Değerlendirme ve Yorum Sistemi | **Ahmet Uysal (AU)** | `AIR-54` |
| `07` Mesajlaşma, Arşivleme ve Sohbet Silme | **Ahmet Uysal (AU)** | `AIR-56` |
| `08` Favoriler (İstek Listesi) | **Ahmet Uysal (AU)** | `AIR-22` |
| `09` Admin Yönetimi ve Moderasyon | **Ahmet Uysal (AU)** | `AIR-23` |
