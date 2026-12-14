# 🎯 `03-presentation-controllers/` — Katman 3: Kontrolcü (Controller)

Bu klasörde HTTP isteklerini doğrulayıp `Service` katmanına aktaran ve standart JSON yanıtları üreten 9 kontrolcü dosyası yer alır.

| Dosya | Kapsam | Sorumlu Ekip Üyesi |
| :--- | :--- | :--- |
| `01-userController.js` | `/api/auth/*` ve `/api/users/*` kontrolcüleri (`AIR-42`) | **Ahmet Kayra Altıparmak (AA)** |
| `02-listingController.js` | `/api/listings` CRUD kontrolcüleri (`AIR-45`) | **Ahmet Uysal (AU)** |
| `03-searchController.js` | `GET /api/listings` arama ve filtreleme kontrolcüsü (`AIR-48`) | **Ahmet Uysal (AU)** |
| `04-reservationController.js` | `/api/reservations/*` kontrolcüleri (`AIR-50`) | **Ahmet Kayra Altıparmak (AA)** |
| `05-paymentController.js` | `/api/reservations/calculate` ve `/api/payments` kontrolcüleri (`AIR-52`) | **Ahmet Kayra Altıparmak (AA)** |
| `06-reviewController.js` | `/api/reviews/*` puanlama ve yorum kontrolcüleri (`AIR-54`) | **Ahmet Uysal (AU)** |
| `07-messageController.js` | `/api/messages/*` mesajlaşma, arşivleme ve silme kontrolcüleri (`AIR-56`) | **Ahmet Uysal (AU)** |
| `08-favoriteController.js` | `/api/favorites/*` kontrolcüleri (`AIR-22`) | **Ahmet Uysal (AU)** |
| `09-adminController.js` | `/api/admin/*` yönetici kontrolcüleri (`AIR-23`) | **Ahmet Uysal (AU)** |
