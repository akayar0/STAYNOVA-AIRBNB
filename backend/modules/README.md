# 🛣️ `backend/modules/` — Katman 4: Modül Yönlendirme (REST API Routes)

Bu klasör, 9 iş modülünün her birini ayrı alt dizinlerde izole eden HTTP rota yöneticilerini içerir.

| Alt Klasör & Dosya | API Uç Noktaları | Jira Görevi | Sorumlu Ekip Üyesi |
| :--- | :--- | :--- | :--- |
| `01-kullanici-yonetimi/userRoutes.js` | `POST /api/auth/*`, `PUT /api/users/*` | `AIR-42` | **Ahmet Kayra Altıparmak (AA)** |
| `02-ilan-yonetimi/listingManageRoutes.js` | `GET/POST/PUT/DELETE /api/listings/:id` | `AIR-45` | **Ahmet Uysal (AU)** |
| `03-arama-ve-filtreleme/searchRoutes.js` | `GET /api/listings?...` | `AIR-48` | **Ahmet Uysal (AU)** |
| `04-rezervasyon-yonetimi/reservationRoutes.js` | `GET/POST /api/reservations`, `PUT /status`, `PUT /cancel` | `AIR-50` | **Ahmet Kayra Altıparmak (AA)** |
| `05-odeme-yonetimi/paymentRoutes.js` | `POST /api/reservations/calculate`, `GET /api/payments` | `AIR-52` | **Ahmet Kayra Altıparmak (AA)** |
| `06-degerlendirme-ve-yorum/reviewRoutes.js` | `POST /api/reviews`, `PUT /reply`, `POST /report` | `AIR-54` | **Ahmet Uysal (AU)** |
| `07-mesajlasma/messageRoutes.js` | `GET/POST /api/messages`, `PUT /read`, `PUT /archive`, `DELETE /thread/:key` | `AIR-56` | **Ahmet Uysal (AU)** |
| `08-favoriler/favoriteRoutes.js` | `GET /api/favorites`, `POST /api/favorites/toggle` | `AIR-22` | **Ahmet Uysal (AU)** |
| `09-admin-yonetimi/adminRoutes.js` | `GET /api/admin/dashboard`, `PUT /users/:id`, `PUT /listings/:id/moderate`, `PUT /reviews/:id/moderate` | `AIR-23` | **Ahmet Uysal (AU)** |
