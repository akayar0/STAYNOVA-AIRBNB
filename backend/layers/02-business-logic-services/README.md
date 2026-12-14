# 🧠 `02-business-logic-services/` — Katman 2: İş Mantığı (Service)

Bu klasörde iş kuralları, yetki kontrolleri, fiyat/çakışma hesaplamaları ve moderasyon kurallarını yürüten 9 servis dosyası yer alır.

| Dosya | Sorumluluk Alanı | Sorumlu Ekip Üyesi |
| :--- | :--- | :--- |
| `01-userService.js` | Kayıt, rol ayrışımlı giriş, şifre sıfırlama, askıya alma/engelleme kontrolleri (`AIR-42`) | **Ahmet Kayra Altıparmak (AA)** |
| `02-listingService.js` | İlan CRUD, zorunlu moderasyon onayı (`pending_approval`) ve sahiplik kontrolü (`AIR-45`) | **Ahmet Uysal (AU)** |
| `03-searchService.js` | Konum, tarih çakışması, misafir sayısı, fiyat ve olanak filtreleme motoru (`AIR-48`) | **Ahmet Uysal (AU)** |
| `04-reservationService.js` | Çift rezervasyon önleme, rezervasyon onay/tamamlama ve esnek/orta/katı iptal iadesi (`AIR-50`) | **Ahmet Kayra Altıparmak (AA)** |
| `05-paymentService.js` | Dinamik fiyat dökümü, 3D ödeme simülasyonu ve misafir/ev sahibi işlem izolasyonu (`AIR-52`) | **Ahmet Kayra Altıparmak (AA)** |
| `06-reviewService.js` | Yalnızca tamamlanan konaklamalara yorum yazma, yanıt ve spam bildirimi (`AIR-54`) | **Ahmet Uysal (AU)** |
| `07-messageService.js` | Sohbet dizisi gruplama, okundu bilgisi, arşivleme ve sohbet silme (`AIR-56`) | **Ahmet Uysal (AU)** |
| `08-favoriteService.js` | Tek tıkla favori ekle/çıkar iş mantığı (`AIR-22`) | **Ahmet Uysal (AU)** |
| `09-adminService.js` | Platform KPI istatistikleri, rol/ban yönetimi, ilan ve yorum moderasyonu (`AIR-23`) | **Ahmet Uysal (AU)** |
