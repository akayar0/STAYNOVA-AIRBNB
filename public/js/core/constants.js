// Çekirdek Sabitler: Olanaklar, Mülk Kategorileri ve İptal Politikaları
const AMENITY_META = {
  wifi: { label: 'Fiber Wi-Fi', icon: '📶' },
  pool: { label: 'Özel / Isıtmalı Havuz', icon: '🏊' },
  ac: { label: 'İklimlendirme / Klima', icon: '❄️' },
  parking: { label: 'Ücretsiz Otopark', icon: '🚗' },
  kitchen: { label: 'Donanımlı Mutfak', icon: '🍳' },
  sea_view: { label: 'Panoramik Manzara', icon: '🌊' },
  jacuzzi: { label: 'Jakuzi & Spa', icon: '🛁' },
  breakfast: { label: 'Kahvaltı Dahil', icon: '🥐' },
  reception_24h: { label: '7/24 Resepsiyon', icon: '🛎️' },
  workspace: { label: 'Çalışma Alanı', icon: '💻' },
  fireplace: { label: 'Şömine', icon: '🔥' },
  washer: { label: 'Çamaşır Makinesi', icon: '🧺' },
  pet_friendly: { label: 'Evcil Hayvan Uygun', icon: '🐾' },
  gym: { label: 'Fitness & Yoga Alanı', icon: '🏋️' }
};

const PROPERTY_TYPE_META = {
  all: { label: 'Tüm Konaklamalar', icon: '✨' },
  villa: { label: 'Müstakil Villa', icon: '🏡' },
  otel_odasi: { label: 'Butik Otel Odası', icon: '🏨' },
  daire: { label: 'Rezidans & Daire', icon: '🏢' },
  bungalov: { label: 'Doğa & Bungalov', icon: '🌲' },
  paylasimli_oda: { label: 'Paylaşımlı Oda', icon: '🛏️' }
};

const POLICY_META = {
  esnek: { label: 'Esnek İptal (%100 Tam İade)', desc: 'Giriş tarihine kadar yapılan iptallerde %100 kesintisiz ücret iadesi ve otomatik takvim serbest bırakma.' },
  orta: { label: 'Orta Esneklik (%75 İade)', desc: 'İptal durumunda toplam tutarın %75\'i iade edilir, takvim anında serbest bırakılır.' },
  kati: { label: 'Katı Politika (%50 İade)', desc: 'İptal durumunda toplam tutarın %50\'si iade edilir, takvim anında serbest bırakılır.' }
};

