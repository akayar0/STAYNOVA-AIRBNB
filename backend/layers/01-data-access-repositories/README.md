# 🗃️ `01-data-access-repositories/` — Katman 1: Veri Erişim (Repository)

Bu klasörde SQLite 3 tablolarıyla doğrudan haberleşen 9 modülün veri erişim (`Repository`) dosyaları bulunur.

| Dosya | Sorumluluk Alanı | Sorumlu Ekip Üyesi |
| :--- | :--- | :--- |
| `01-userRepository.js` | Kullanıcı kayıt, sorgulama, profil/şifre ve hesap durumu SQL sorguları (`AIR-42`) | **Ahmet Kayra Altıparmak (AA)** |
| `02-listingRepository.js` | İlan ekleme, güncelleme, silme ve listeleme sorguları (`AIR-45`) | **Ahmet Uysal (AU)** |
| `03-searchRepository.js` | Arama ve filtreleme için ham ilan veri çekme sorguları (`AIR-48`) | **Ahmet Uysal (AU)** |
| `04-reservationRepository.js` | Rezervasyon oluşturma, durum güncelleme ve iptal kayıtları (`AIR-50`) | **Ahmet Kayra Altıparmak (AA)** |
| `05-paymentRepository.js` | Ödeme işlemi, e-fatura ve iade kayıtları (`AIR-52`) | **Ahmet Kayra Altıparmak (AA)** |
| `06-reviewRepository.js` | Puanlama, yorum ekleme, ev sahibi yanıtı ve şikayet işaretleme (`AIR-54`) | **Ahmet Uysal (AU)** |
| `07-messageRepository.js` | Sohbet mesajları, okundu/arşivleme ve sohbet silme sorguları (`AIR-56`) | **Ahmet Uysal (AU)** |
| `08-favoriteRepository.js` | Favori ekleme, çıkarma ve kullanıcı favori listesi sorguları (`AIR-22`) | **Ahmet Uysal (AU)** |
| `09-adminRepository.js` | Yönetici istatistikleri, moderasyon ve kullanıcı denetim sorguları (`AIR-23`) | **Ahmet Uysal (AU)** |
