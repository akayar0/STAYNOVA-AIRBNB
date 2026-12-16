const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');
const { hashPassword } = require('./auth');
const { EXTENDED_LISTINGS } = require('./config/allSampleListings');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'staynova.sqlite');
const db = new DatabaseSync(dbPath);

function initDb() {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'guest',
      phone TEXT DEFAULT '',
      avatar TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      city TEXT DEFAULT 'İstanbul',
      preferences_json TEXT DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'active',
      status_reason TEXT DEFAULT '',
      reset_code TEXT DEFAULT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS listings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      host_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      property_type TEXT NOT NULL,
      category_label TEXT NOT NULL,
      city TEXT NOT NULL,
      district TEXT NOT NULL,
      neighborhood TEXT DEFAULT '',
      address TEXT NOT NULL,
      lat REAL DEFAULT 36.8,
      lng REAL DEFAULT 30.7,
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
      adults INTEGER NOT NULL DEFAULT 2,
      children INTEGER NOT NULL DEFAULT 0,
      nightly_breakdown_json TEXT NOT NULL DEFAULT '[]',
      accommodation_total REAL NOT NULL,
      cleaning_fee REAL NOT NULL DEFAULT 0,
      service_fee REAL NOT NULL DEFAULT 0,
      tax_amount REAL NOT NULL DEFAULT 0,
      total_price REAL NOT NULL,
      host_net_payout REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      cancellation_reason TEXT DEFAULT '',
      refund_amount REAL NOT NULL DEFAULT 0,
      guest_note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (guest_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_code TEXT NOT NULL UNIQUE,
      invoice_no TEXT NOT NULL UNIQUE,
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
      payment_status TEXT NOT NULL DEFAULT 'paid',
      created_at TEXT NOT NULL,
      FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
      FOREIGN KEY (guest_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (host_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id INTEGER NOT NULL,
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
      FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (guest_id) REFERENCES users(id) ON DELETE CASCADE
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
      created_at TEXT NOT NULL,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      listing_id INTEGER NOT NULL,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(user_id, listing_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (listing_id) REFERENCES listings(id) ON DELETE CASCADE
    );
  `);

  try {
    db.exec("ALTER TABLE users ADD COLUMN status_reason TEXT DEFAULT ''");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE users ADD COLUMN host_alerts_json TEXT NOT NULL DEFAULT '[]'");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE payments ADD COLUMN iyzico_payment_id TEXT DEFAULT ''");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE payments ADD COLUMN iyzico_transaction_id TEXT DEFAULT ''");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE payments ADD COLUMN payment_provider TEXT DEFAULT 'staynova'");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE reviews ADD COLUMN accuracy_rating INTEGER NOT NULL DEFAULT 5");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE reviews ADD COLUMN checkin_rating INTEGER NOT NULL DEFAULT 5");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE reviews ADD COLUMN value_rating INTEGER NOT NULL DEFAULT 5");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE reviews ADD COLUMN safety_rating INTEGER NOT NULL DEFAULT 5");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE listings ADD COLUMN warning_count INTEGER NOT NULL DEFAULT 0");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE listings ADD COLUMN warning_history_json TEXT NOT NULL DEFAULT '[]'");
  } catch (_) {}
  // Mevcut düşük puanlı şikayetli yorumların yeni kriterlerini gerçekçi olarak senkronize et
  try {
    db.prepare(`
      UPDATE reviews
      SET accuracy_rating = 2, checkin_rating = 2, value_rating = 1, safety_rating = 2
      WHERE overall_rating < 2.5 AND accuracy_rating = 5 AND value_rating = 5
    `).run();
  } catch (_) {}

  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM users').get();
  if (countRow.cnt === 0) {
    seedDatabase();
  }
  ensureAdditionalSeedUsers();
  ensureGlobalListings();
  exportReadableDatabaseFiles();
}

const ADDITIONAL_SEED_USERS = [
  {
    name: 'Deniz Aydın',
    email: 'deniz.aydin@staynova.com',
    password: 'Deniz2026!',
    role: 'guest',
    phone: '+90 532 614 88 21',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
    bio: 'Fotoğrafçı ve hafta sonu doğa rotaları tutkunu. Ege kıyıları ve Karadeniz yaylalarını keşfetmeyi seviyorum.',
    city: 'İzmir',
    status: 'active',
    createdAt: '2026-06-02T09:30:00Z'
  },
  {
    name: 'Caner Koç',
    email: 'caner.koc@staynova.com',
    password: 'Caner2026!',
    role: 'host',
    phone: '+90 541 725 34 19',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80',
    bio: 'Fethiye ve Göcek bölgesinde butik taş ev ve deniz manzaralı yazlık mülk işletmecisiyim.',
    city: 'Muğla',
    status: 'active',
    createdAt: '2026-06-14T11:15:00Z'
  },
  {
    name: 'Selin Öztürk',
    email: 'selin.ozturk@staynova.com',
    password: 'Selin2026!',
    role: 'guest',
    phone: '+90 536 482 11 04',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
    bio: 'İç mimar ve gastronomi gezgini. Tarihi dokusu korunmuş butik konaklamaları tercih ediyorum.',
    city: 'Ankara',
    status: 'active',
    createdAt: '2026-07-05T14:45:00Z'
  },
  {
    name: 'Emre Yıldız',
    email: 'emre.yildiz@staynova.com',
    password: 'Emre2026!',
    role: 'host',
    phone: '+90 538 910 56 72',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
    bio: 'Kapadokya Ürgüp ve Avanos bölgesinde teraslı mağara süitleri ve butik otel odaları yönetiyorum.',
    city: 'Nevşehir',
    status: 'active',
    createdAt: '2026-07-19T08:20:00Z'
  },
  {
    name: 'Ayşe Karahan',
    email: 'ayse.karahan@staynova.com',
    password: 'Ayse2026!',
    role: 'guest',
    phone: '+90 545 309 47 65',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=300&q=80',
    bio: 'Akademisyen ve aile tatili planlayıcısı. Geniş bahçeli ve çocuk dostu evleri tercih ediyorum.',
    city: 'Antalya',
    status: 'active',
    createdAt: '2026-08-11T16:10:00Z'
  },
  {
    name: 'Kaan Polat',
    email: 'kaan.polat@staynova.com',
    password: 'Kaan2026!',
    role: 'guest',
    phone: '+90 539 218 93 40',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80',
    bio: 'Ürün tasarımcısı ve uzaktan çalışan gezgin. Şehir içi modern loft dairelerde konaklamayı seviyorum.',
    city: 'İstanbul',
    status: 'active',
    createdAt: '2026-09-03T12:00:00Z'
  },
  {
    name: 'Derya Aksoy',
    email: 'derya.aksoy@staynova.com',
    password: 'Derya2026!',
    role: 'host',
    phone: '+90 542 867 15 29',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
    bio: 'Doğu Karadeniz yaylalarında ahşap dağ evleri ve şömineli bungalov işletmecisiyim.',
    city: 'Rize',
    status: 'active',
    createdAt: '2026-09-21T10:05:00Z'
  }
];

function ensureAdditionalSeedUsers() {
  const defaultPrefs = JSON.stringify({
    currency: 'TRY',
    language: 'tr-TR',
    emailNotifications: true,
    smsNotifications: true,
    marketingNotifications: false,
    darkMode: false
  });
  const checkStmt = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)');
  const insertStmt = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone, avatar, bio, city, preferences_json, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const u of ADDITIONAL_SEED_USERS) {
    const exists = checkStmt.get(u.email);
    if (!exists) {
      insertStmt.run(
        u.name,
        u.email,
        hashPassword(u.password),
        u.role,
        u.phone,
        u.avatar,
        u.bio,
        u.city,
        defaultPrefs,
        u.status,
        u.createdAt
      );
    }
  }
}

function exportReadableDatabaseFiles() {
  try {
    const tables = ['users', 'listings', 'reservations', 'payments', 'reviews', 'messages', 'favorites'];
    const jsonDump = {};
    let sqlOut = '-- =============================================================================\n';
    sqlOut += '-- STAYNOVA OTEL VE AIRBNB REZERVASYON SİSTEMİ - İLİŞKİSEL VERİTABANI (SQLite 3)\n';
    sqlOut += '-- Ana İkili (Binary) Veritabanı Dosyası: data/staynova.sqlite\n';
    sqlOut += '-- Okunabilir SQL Şema ve Veri Dökümü: data/staynova_veritabani.sql\n';
    sqlOut += '-- =============================================================================\n\n';
    sqlOut += 'PRAGMA foreign_keys = ON;\n\n';

    for (const t of tables) {
      const schemaRow = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name=?").get(t);
      if (schemaRow && schemaRow.sql) {
        sqlOut += `-- -----------------------------------------------------------------------------\n`;
        sqlOut += `-- TABLO: ${t.toUpperCase()}\n`;
        sqlOut += `-- -----------------------------------------------------------------------------\n`;
        sqlOut += `${schemaRow.sql};\n\n`;
      }
      const rows = db.prepare(`SELECT * FROM ${t}`).all();
      jsonDump[t] = rows;
      if (rows.length > 0) {
        const cols = Object.keys(rows[0]);
        for (const r of rows) {
          const vals = cols.map(c => {
            const v = r[c];
            if (v === null || v === undefined) return 'NULL';
            if (typeof v === 'number') return String(v);
            return `'${String(v).replace(/'/g, "''")}'`;
          });
          sqlOut += `INSERT INTO ${t} (${cols.join(', ')}) VALUES (${vals.join(', ')});\n`;
        }
        sqlOut += '\n';
      }
    }

    fs.writeFileSync(path.join(dataDir, 'staynova_veritabani.sql'), sqlOut, 'utf8');
    fs.writeFileSync(path.join(dataDir, 'staynova_veritabani.json'), JSON.stringify(jsonDump, null, 2), 'utf8');
  } catch (_) {}
}

function ensureGlobalListings() {
  const insertListing = db.prepare(`
    INSERT INTO listings (
      host_id, title, description, property_type, category_label,
      city, district, neighborhood, address, lat, lng,
      base_price, cleaning_fee, max_adults, max_children, bedrooms, beds, bathrooms,
      amenities_json, photos_json, seasonal_multipliers_json, blocked_dates_json,
      cancellation_policy, status, moderation_note, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  if (!Array.isArray(EXTENDED_LISTINGS)) return;

  for (const item of EXTENDED_LISTINGS) {
    const existing = db.prepare('SELECT id FROM listings WHERE city = ? AND title = ?').get(item.city, item.title);
    if (!existing) {
      insertListing.run(
        item.hostId || 2,
        item.title,
        item.description,
        item.propertyType || 'daire',
        item.categoryLabel || 'Rezidans & Daire',
        item.city,
        item.district,
        item.neighborhood || '',
        item.address || '',
        item.lat || 36.8,
        item.lng || 30.7,
        item.basePrice,
        item.cleaningFee || 0,
        item.maxAdults || 2,
        item.maxChildren || 0,
        item.bedrooms || 1,
        item.beds || 1,
        item.bathrooms || 1,
        JSON.stringify(item.amenities || []),
        JSON.stringify(item.photos || []),
        JSON.stringify(item.seasonalMultipliers || []),
        JSON.stringify(item.blockedDates || []),
        item.cancellationPolicy || 'esnek',
        item.status || 'active',
        item.moderationNote || 'Onaylandı',
        item.createdAt || '2026-04-01T10:00:00Z'
      );
    }
  }
}

function seedDatabase() {
  const defaultPasswordHash = hashPassword('123456');

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone, avatar, bio, city, preferences_json, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const defaultPrefs = JSON.stringify({
    currency: 'TRY',
    language: 'tr-TR',
    emailNotifications: true,
    smsNotifications: true,
    marketingNotifications: false,
    darkMode: false
  });

  // 1: Misafir (Guest)
  insertUser.run(
    'Elif Kaya',
    'misafir@staynova.com',
    defaultPasswordHash,
    'guest',
    '+90 532 410 22 88',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    'Mimari tasarım meraklısı ve butik otel gezgini. Ege ve Akdeniz koylarını keşfetmeyi seviyorum.',
    'İstanbul',
    defaultPrefs,
    'active',
    '2026-02-14T10:15:00Z'
  );

  // 2: Ev Sahibi (Host 1 - Akdeniz & Ege Villaları / Otelleri)
  insertUser.run(
    'Kerem Arslan (Süper Ev Sahibi)',
    'evsahibi@staynova.com',
    defaultPasswordHash,
    'host',
    '+90 544 892 19 05',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    '10 yılı aşkın süredir Kaş, Bodrum ve Kapadokya bölgelerinde butik otel ve lüks taş villa işletmeciliği yapıyorum.',
    'Antalya',
    defaultPrefs,
    'active',
    '2026-01-10T09:00:00Z'
  );

  // 3: Yönetici (Admin)
  insertUser.run(
    'Selim Demir (Sistem Yöneticisi)',
    'admin@staynova.com',
    defaultPasswordHash,
    'admin',
    '+90 530 900 00 01',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    'StayNova Otel & Airbnb Platformu Baş Yöneticisi ve Güvenlik Denetçisi.',
    'Ankara',
    defaultPrefs,
    'active',
    '2026-01-01T08:00:00Z'
  );

  // 4: İkinci Ev Sahibi (Host 2 - İstanbul & Sapanca)
  insertUser.run(
    'Zeynep Yalçın (Otel & Bungalov)',
    'zeynep@staynova.com',
    defaultPasswordHash,
    'host',
    '+90 535 712 44 90',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    'İstanbul Boğaz hattı tasarım daireler ve Sapanca göl manzaralı ısıtmalı havuzlu bungalovların işletmecisiyim.',
    'İstanbul',
    defaultPrefs,
    'active',
    '2026-03-05T11:30:00Z'
  );

  // 5: İkinci Misafir (Guest 2)
  insertUser.run(
    'Mert Çelik',
    'mert@staynova.com',
    defaultPasswordHash,
    'guest',
    '+90 533 678 12 34',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
    'Yazılım mühendisi ve uzaktan çalışan dijital göçebe. Hızlı Wi-Fi olan sakin mekanları tercih ederim.',
    'İzmir',
    defaultPrefs,
    'active',
    '2026-04-19T14:20:00Z'
  );

  // 6: Askıya alınmış örnek kullanıcı (Admin testi için)
  insertUser.run(
    'Burak Şahin',
    'burak@staynova.com',
    defaultPasswordHash,
    'guest',
    '+90 555 111 22 33',
    'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
    'Seyahat sever.',
    'Bursa',
    defaultPrefs,
    'suspended',
    '2026-05-12T16:40:00Z'
  );

  const insertListing = db.prepare(`
    INSERT INTO listings (
      host_id, title, description, property_type, category_label,
      city, district, neighborhood, address, lat, lng,
      base_price, cleaning_fee, max_adults, max_children, bedrooms, beds, bathrooms,
      amenities_json, photos_json, seasonal_multipliers_json, blocked_dates_json,
      cancellation_policy, status, moderation_note, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // İlan 1: Kaş Sonsuzluk Havuzlu Villa
  insertListing.run(
    2,
    'Villa Azure: Meis Adası Manzaralı Sonsuzluk Havuzlu Lüks Taş Villa',
    'Kaş Çukurbağ Yarımadası\'nda kesintisiz Akdeniz ve Meis Adası manzarasına hakim, özel ısıtmalı sonsuzluk havuzu, jakuzili süit yatak odaları, tam donanımlı gurme mutfağı ve geniş güneşlenme terasıyla unutulmaz bir tatil deneyimi sunar. Her odada yüksek hızlı fiber Wi-Fi ve klima mevcuttur.',
    'villa',
    'Müstakil Villa',
    'Antalya',
    'Kaş',
    'Çukurbağ Yarımadası',
    'Çukurbağ Yarımadası İnönü Cad. No:42 Kaş / Antalya',
    36.1912,
    29.6154,
    8500,
    1250,
    6,
    2,
    3,
    4,
    3,
    JSON.stringify(['wifi', 'pool', 'ac', 'parking', 'kitchen', 'sea_view', 'jacuzzi', 'washer', 'workspace']),
    JSON.stringify([
      { id: 'p1', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', caption: 'Gece Aydınlatmalı Sonsuzluk Havuzu ve Teras', isCover: true },
      { id: 'p2', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', caption: 'Panoramik Deniz Manzaralı Dış Cephe', isCover: false },
      { id: 'p3', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', caption: 'Modern Açık Plan Salon & Gurme Mutfak', isCover: false },
      { id: 'p4', url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80', caption: 'Jakuzili Ebeveyn Süit Yatak Odası', isCover: false }
    ]),
    JSON.stringify([
      { id: 's1', label: 'Kasım Ara Tatil & Sonbahar Dönemi', startDate: '2026-11-01', endDate: '2026-11-15', multiplier: 1.15 },
      { id: 's2', label: 'Yılbaşı Özel Haftası', startDate: '2026-12-25', endDate: '2027-01-04', multiplier: 1.40 },
      { id: 's3', label: 'Yaz Yüksek Sezonu', startDate: '2026-06-15', endDate: '2026-09-15', multiplier: 1.35 }
    ]),
    JSON.stringify(['2026-11-05', '2026-11-06']),
    'esnek',
    'active',
    'Onaylandı - Süper Ev Sahibi Mülkü',
    '2026-01-20T12:00:00Z'
  );

  // İlan 2: Kapadokya Mağara Butik Otel Süiti
  insertListing.run(
    2,
    'Cappadocia Cave Royal Suite: Balon Manzaralı Özel Teraslı Kaya Otel Odası',
    'Göreme\'nin kalbinde bin yıllık doğal tüf kayalara oyulmuş kemerli mimariye sahip kral süiti. Sabah gün doğumunda yüzlerce sıcak hava balonunu özel terasınızdan veya taş şömineli jakuzinizden izleyebilirsiniz. Serpme organik Kapadokya kahvaltısı ve 7/24 resepsiyon hizmeti fiyata dahildir.',
    'otel_odasi',
    'Butik Otel Odası',
    'Nevşehir',
    'Göreme',
    'Aydınlı Mahallesi',
    'Aydınlı Mah. Görceli Sok. No:18 Göreme / Nevşehir',
    38.6431,
    34.8289,
    6200,
    500,
    2,
    1,
    1,
    1,
    1,
    JSON.stringify(['wifi', 'ac', 'parking', 'jacuzzi', 'breakfast', 'reception_24h', 'fireplace', 'workspace']),
    JSON.stringify([
      { id: 'p21', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80', caption: 'Kemerli Taş Süit ve Jakuzi Alanı', isCover: true },
      { id: 'p22', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', caption: 'Gün Doğumu Balon Manzaralı Otel Terası', isCover: false },
      { id: 'p23', url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80', caption: 'El İşçiliği Doğal Kaya Yatak Odası', isCover: false },
      { id: 'p24', url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80', caption: 'Otel Avlusu ve Restoran', isCover: false }
    ]),
    JSON.stringify([
      { id: 's21', label: 'Sonbahar Balon Festivali', startDate: '2026-11-01', endDate: '2026-11-30', multiplier: 1.20 }
    ]),
    JSON.stringify(['2026-11-12']),
    'esnek',
    'active',
    'Onaylandı',
    '2026-02-01T15:30:00Z'
  );

  // İlan 3: İstanbul Galata / Karaköy Boğaz Manzaralı Loft Daire
  insertListing.run(
    4,
    'Galata Heritage Loft: Tarihi Yarımada ve Boğaz Manzaralı Tasarım Teras Daire',
    'Galata Kulesi\'ne yalnızca 150 metre yürüme mesafesinde, 19. yüzyıldan kalma restore edilmiş tarihi binanın en üst katında yer alan yüksek tavanlı, tuğla duvarlı tasarım loft daire. Özel çatı terasından Haliç ve Boğaz silüetini izlerken kahvenizi yudumlayın. Dijital göçebeler için 1000 Mbps simetrik fiber internet.',
    'daire',
    'Rezidans & Daire',
    'İstanbul',
    'Beyoğlu',
    'Bereketzade / Galata',
    'Bereketzade Mah. Büyük Hendek Cad. No:27 Kat:5 Beyoğlu / İstanbul',
    41.0256,
    28.9742,
    4400,
    750,
    4,
    1,
    2,
    2,
    1,
    JSON.stringify(['wifi', 'ac', 'kitchen', 'sea_view', 'washer', 'workspace']),
    JSON.stringify([
      { id: 'p31', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', caption: 'Yüksek Tavanlı Galata Tasarım Salon', isCover: true },
      { id: 'p32', url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80', caption: 'Modern Mutfak ve Yemek Alanı', isCover: false },
      { id: 'p33', url: 'https://images.unsplash.com/photo-1540518614846-7ede433c4573?auto=format&fit=crop&w=1200&q=80', caption: 'Panoramik Pencereli Yatak Odası', isCover: false }
    ]),
    JSON.stringify([
      { id: 's31', label: 'Yılbaşı İstanbul Dönemi', startDate: '2026-12-20', endDate: '2027-01-05', multiplier: 1.25 }
    ]),
    JSON.stringify([]),
    'orta',
    'active',
    'Onaylandı',
    '2026-03-10T10:00:00Z'
  );

  // İlan 4: Sapanca Isıtmalı Havuzlu & Şömineli Orman Bungalov
  insertListing.run(
    4,
    'Sapanca Pine Glamping Dome & Bungalov: Isıtmalı Havuzlu & Odun Şömineli',
    'Sapanca Kırkpınar ormanlarının içinde, tamamen izole müstakil bahçeli, dört mevsim 32 derece sıcaklığa sahip ısıtmalı havuzlu, döküm odun şömineli ve gökyüzü izleme cam tavanlı lüks üçgen bungalov. Evcil hayvan dostu bahçemiz ve barbekü alanımız mevcuttur.',
    'bungalov',
    'Doğa & Bungalov',
    'Sakarya',
    'Sapanca',
    'Kırkpınar',
    'Kırkpınar Soğuksu Mah. Meşe Sok. No:9 Sapanca / Sakarya',
    40.6914,
    30.2233,
    4900,
    600,
    3,
    2,
    2,
    2,
    1,
    JSON.stringify(['wifi', 'pool', 'ac', 'parking', 'kitchen', 'jacuzzi', 'breakfast', 'fireplace', 'pet_friendly']),
    JSON.stringify([
      { id: 'p41', url: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80', caption: 'Orman İçi Ahşap Üçgen Bungalov ve Havuz', isCover: true },
      { id: 'p42', url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', caption: 'Şömineli Sıcak Ahşap İç Mekan', isCover: false },
      { id: 'p43', url: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80', caption: 'Kış Bahçesi ve Ateş Çukuru', isCover: false }
    ]),
    JSON.stringify([
      { id: 's41', label: 'Kış Şömine & Sıcak Havuz Sezonu', startDate: '2026-11-15', endDate: '2027-02-28', multiplier: 1.20 }
    ]),
    JSON.stringify(['2026-11-20', '2026-11-21']),
    'esnek',
    'active',
    'Onaylandı',
    '2026-03-22T14:15:00Z'
  );

  // İlan 5: Bodrum Yalıkavak Marina Butik Otel & Beach Suite
  insertListing.run(
    2,
    'Yalıkavak Breeze Boutique Hotel: Özel İskeleli Deluxe Deniz Manzaralı Oda',
    'Bodrum Yalıkavak Marina\'ya 5 dakika mesafede, özel beyaz kumlu plajı ve ahşap iskelesi bulunan yetişkin konseptli tasarım butik otel odası. Ege mutfağının seçkin lezzetlerini sunan restoranımız, 7/24 resepsiyon, vale otopark ve yoga terasımızla hizmetinizdeyiz.',
    'otel_odasi',
    'Butik Otel Odası',
    'Muğla',
    'Bodrum',
    'Yalıkavak',
    'Yalıkavak Mah. Çökertme Cad. No:64 Bodrum / Muğla',
    37.1084,
    27.2891,
    7100,
    600,
    2,
    0,
    1,
    1,
    1,
    JSON.stringify(['wifi', 'pool', 'ac', 'parking', 'sea_view', 'breakfast', 'reception_24h', 'gym']),
    JSON.stringify([
      { id: 'p51', url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', caption: 'Yalıkavak Koy Manzaralı Havuz ve Güneşlenme Terası', isCover: true },
      { id: 'p52', url: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80', caption: 'Bohem Ege Tarzı Deluxe Oda', isCover: false },
      { id: 'p53', url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80', caption: 'Özel İskele ve Beach Lounge', isCover: false }
    ]),
    JSON.stringify([
      { id: 's51', label: 'Bodrum Yaz Sezonu', startDate: '2026-06-01', endDate: '2026-09-30', multiplier: 1.45 }
    ]),
    JSON.stringify([]),
    'kati',
    'active',
    'Onaylandı',
    '2026-04-02T09:45:00Z'
  );

  // İlan 6: Alaçatı Taş Ev & Paylaşımlı Sosyal Hostel/Konuk Evi Odası
  insertListing.run(
    2,
    'Alaçatı Windsurf Co-Living: Rüzgar Sörfü Okuluna Yakın Paylaşımlı Tasarım Oda',
    'Alaçatı Hacımemiş\'te tarihi cumbalı taş konak içerisinde sörfçüler, gezginler ve uzaktan çalışanlar için tasarlanmış 4 kişilik ferah paylaşımlı oda ve ortak çalışma bahçesi. Begonvillerle çevrili avluda ortak mutfak, yüksek hızlı internet ve bisiklet kullanımı dahildir.',
    'paylasimli_oda',
    'Paylaşımlı Oda',
    'İzmir',
    'Çeşme',
    'Alaçatı',
    'Alaçatı Mah. 12014 Sok. No:11 Çeşme / İzmir',
    38.2851,
    26.3765,
    1450,
    200,
    2,
    0,
    1,
    4,
    2,
    JSON.stringify(['wifi', 'ac', 'kitchen', 'breakfast', 'workspace', 'washer']),
    JSON.stringify([
      { id: 'p61', url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80', caption: 'Ferah Tasarım Paylaşımlı Oda ve Kişisel Dolaplar', isCover: true },
      { id: 'p62', url: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80', caption: 'Begonvilli Taş Avlu ve Ortak Çalışma Alanı', isCover: false }
    ]),
    JSON.stringify([]),
    JSON.stringify([]),
    'esnek',
    'active',
    'Onaylandı',
    '2026-04-18T11:20:00Z'
  );

  // İlan 7: Rize Çamlıhemşin Pokut Yaylası Bulutların Üzerinde Dağ Evi (Onay Bekleyen İlan - Admin Moderasyon Testi İçin + Aktif İlan)
  insertListing.run(
    4,
    'Ayder & Pokut Cloud Chalet: Sis Denizi Manzaralı Otantik Karadeniz Dağ Evi',
    'Çamlıhemşin yaylalarında 1800 metre rakımda, sabah uyandığınızda ayaklarınızın altında uzanan bulut denizini izleyebileceğiniz kestane ağacından inşa edilmiş otantik dağ evi ve butik konaklama.',
    'bungalov',
    'Doğa & Bungalov',
    'Rize',
    'Çamlıhemşin',
    'Pokut Yaylası',
    'Pokut Yaylası Küme Evleri No:14 Çamlıhemşin / Rize',
    40.9612,
    41.0189,
    3800,
    450,
    4,
    2,
    2,
    3,
    1,
    JSON.stringify(['wifi', 'parking', 'kitchen', 'breakfast', 'fireplace', 'pet_friendly']),
    JSON.stringify([
      { id: 'p71', url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80', caption: 'Bulut Denizi Manzaralı Ahşap Yayla Evi', isCover: true },
      { id: 'p72', url: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=80', caption: 'Yayla Terası ve Kahvaltı Sofrası', isCover: false }
    ]),
    JSON.stringify([]),
    JSON.stringify([]),
    'orta',
    'pending_approval',
    'Yeni eklendi, admin moderasyon onayı bekliyor.',
    '2026-10-28T17:00:00Z'
  );

  // Örnek Rezervasyonlar
  const insertReservation = db.prepare(`
    INSERT INTO reservations (
      reservation_code, listing_id, guest_id, host_id,
      check_in, check_out, nights, adults, children,
      nightly_breakdown_json, accommodation_total, cleaning_fee, service_fee, tax_amount,
      total_price, host_net_payout, status, cancellation_reason, refund_amount, guest_note, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Rezervasyon 1: Tamamlanmış (Elif Kaya -> Villa Azure Kaş) -> Yorum yazılmış ve yeni yorum da test edilebilir
  insertReservation.run(
    'STN-2026-1042',
    1,
    1,
    2,
    '2026-09-18',
    '2026-09-22',
    4,
    2,
    0,
    JSON.stringify([
      { date: '2026-09-18', price: 8500, label: 'Standart Tarife' },
      { date: '2026-09-19', price: 8500, label: 'Standart Tarife' },
      { date: '2026-09-20', price: 8500, label: 'Standart Tarife' },
      { date: '2026-09-21', price: 8500, label: 'Standart Tarife' }
    ]),
    34000,
    1250,
    4080,
    3525,
    42855,
    31725,
    'completed',
    '',
    0,
    'Balayı yıldönümümüz için geliyoruz, akşam 16:00 gibi giriş yapacağız.',
    '2026-09-02T14:22:00Z'
  );

  // Rezervasyon 2: Tamamlanmış (Elif Kaya -> Cappadocia Cave Royal Suite) -> Henüz yorum yapılmamış, kullanıcı hemen puanlama test edebilir!
  insertReservation.run(
    'STN-2026-2089',
    2,
    1,
    2,
    '2026-10-10',
    '2026-10-13',
    3,
    2,
    0,
    JSON.stringify([
      { date: '2026-10-10', price: 6200, label: 'Standart Tarife' },
      { date: '2026-10-11', price: 6200, label: 'Standart Tarife' },
      { date: '2026-10-12', price: 6200, label: 'Standart Tarife' }
    ]),
    18600,
    500,
    2232,
    1910,
    23242,
    17190,
    'completed',
    '',
    0,
    'Balon turu için erken saatte uyanacağız, teras hazırlığı için teşekkürler.',
    '2026-10-01T11:10:00Z'
  );

  // Rezervasyon 3: Onaylandı / Aktif Gelecek Seyahat (Elif Kaya -> Galata Heritage Loft)
  insertReservation.run(
    'STN-2026-3410',
    3,
    1,
    4,
    '2026-11-18',
    '2026-11-21',
    3,
    2,
    1,
    JSON.stringify([
      { date: '2026-11-18', price: 4400, label: 'Standart Tarife' },
      { date: '2026-11-19', price: 4400, label: 'Standart Tarife' },
      { date: '2026-11-20', price: 4400, label: 'Standart Tarife' }
    ]),
    13200,
    750,
    1584,
    1395,
    16929,
    12555,
    'confirmed',
    '',
    0,
    'Havalimanından akşam 19:30 gibi geleceğiz.',
    '2026-10-25T16:45:00Z'
  );

  // Rezervasyon 4: Beklemede (Mert Çelik -> Villa Azure Kaş) - Ev Sahibi onay/red testi için
  insertReservation.run(
    'STN-2026-4195',
    1,
    5,
    2,
    '2026-11-24',
    '2026-11-27',
    3,
    4,
    0,
    JSON.stringify([
      { date: '2026-11-24', price: 8500, label: 'Standart Tarife' },
      { date: '2026-11-25', price: 8500, label: 'Standart Tarife' },
      { date: '2026-11-26', price: 8500, label: 'Standart Tarife' }
    ]),
    25500,
    1250,
    3060,
    2675,
    32485,
    24075,
    'pending',
    '',
    0,
    '4 yazılımcı arkadaş uzaktan çalışma ve dinlenme için gelmek istiyoruz.',
    '2026-10-30T19:20:00Z'
  );

  // Rezervasyon 5: İptal Edildi & İade Edildi örneği
  insertReservation.run(
    'STN-2026-1904',
    4,
    5,
    4,
    '2026-10-05',
    '2026-10-07',
    2,
    2,
    0,
    JSON.stringify([
      { date: '2026-10-05', price: 4900, label: 'Standart Tarife' },
      { date: '2026-10-06', price: 4900, label: 'Standart Tarife' }
    ]),
    9800,
    600,
    1176,
    1040,
    12616,
    0,
    'cancelled',
    'Uçuş iptali nedeniyle esnek iptal politikası kapsamında iptal edildi.',
    12616,
    'Şömine için ekstra odun rica ederiz.',
    '2026-09-28T09:15:00Z'
  );

  // Örnek Ödemeler
  const insertPayment = db.prepare(`
    INSERT INTO payments (
      transaction_code, invoice_no, reservation_id, guest_id, host_id,
      amount, refunded_amount, host_payout, platform_commission, tax_amount,
      card_holder, card_masked, card_brand, installments, payment_status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertPayment.run('TRX-884101', 'FAT2026000101', 1, 1, 2, 42855, 0, 31725, 7605, 3525, 'ELİF KAYA', '5406 **** **** 4829', 'Mastercard', 3, 'paid', '2026-09-02T14:23:00Z');
  insertPayment.run('TRX-884209', 'FAT2026000102', 2, 1, 2, 23242, 0, 17190, 4142, 1910, 'ELİF KAYA', '5406 **** **** 4829', 'Mastercard', 1, 'paid', '2026-10-01T11:11:00Z');
  insertPayment.run('TRX-884512', 'FAT2026000103', 3, 1, 4, 16929, 0, 12555, 2979, 1395, 'ELİF KAYA', '4543 **** **** 9012', 'Visa', 1, 'paid', '2026-10-25T16:46:00Z');
  insertPayment.run('TRX-884890', 'FAT2026000104', 4, 5, 2, 32485, 0, 24075, 5735, 2675, 'MERT ÇELİK', '4111 **** **** 1111', 'Visa', 6, 'paid', '2026-10-30T19:21:00Z');
  insertPayment.run('TRX-884055', 'FAT2026000105', 5, 5, 4, 12616, 12616, 0, 0, 1040, 'MERT ÇELİK', '4111 **** **** 1111', 'Visa', 1, 'refunded', '2026-09-28T09:16:00Z');

  // Örnek Yorumlar (Güncel & Yeni Değerlendirmeler)
  const insertReview = db.prepare(`
    INSERT INTO reviews (
      reservation_id, listing_id, guest_id,
      cleanliness_rating, location_rating, communication_rating, overall_rating,
      comment, host_reply, status, report_reason, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertReview.run(
    1,
    1,
    1,
    5,
    5,
    5,
    5.0,
    'Kaş\'taki en huzurlu tatilimizi burada geçirdik! Sabahları deniz esintisiyle uyanıp sonsuzluk havuzunda yüzmek eşsizdi. Evin her köşesi pırıl pırıl, mutfak gereçleri eksiksizdi. Kerem Bey\'in koy ve restoran önerileri tatilimize ayrı bir keyif kattı.',
    'Elif Hanım bu içten değerlendirmeniz bizi çok mutlu etti, Kaş\'ta kapımız size her zaman açık!',
    'approved',
    '',
    '2026-11-28T11:20:00Z'
  );

  insertReview.run(
    2,
    2,
    5,
    5,
    5,
    5,
    5.0,
    'Gün doğumunda onlarca sıcak hava balonunu kendi özel terasımızdan izlemek rüya gibiydi. Doğal kaya odanın sıcak atmosferi, taş jakuzisi ve yöresel serpme kahvaltısı beklentimizin çok üzerindeydi.',
    'Güzel sözleriniz için çok teşekkürler Mert Bey, Kapadokya\'nın büyülü sabahlarında sizi tekrar ağırlamak isteriz!',
    'approved',
    '',
    '2026-12-01T09:45:00Z'
  );

  insertReview.run(
    3,
    3,
    5,
    5,
    5,
    5,
    5.0,
    'İş seyahatim boyunca ev konforunda çalıştım. Fiber internet hızı kesintisizdi, akşamları ise çatı terasından Galata Kulesi ve Haliç manzarasına karşı dinlenmek harikaydı. Konumu sayesinde her yere yürüyerek ulaşabildim.',
    'Mert Bey misafirliğiniz ve nazik yorumunuz için teşekkür ederiz, İstanbul\'a yolunuz düştüğünde yine bekleriz!',
    'approved',
    '',
    '2026-12-04T17:30:00Z'
  );

  insertReview.run(
    4,
    4,
    5,
    5,
    4,
    5,
    4.7,
    'Kış soğuğunda 32 derecelik ısıtmalı havuza girmek ve akşam odun şöminesi başında vakit geçirmek terapi gibiydi. Orman içinde tamamen izole, tertemiz ve huzurlu bir hafta sonu oldu.',
    'Güzel yorumunuz için çok teşekkür ederiz Mert Bey, dört mevsim doğayla buluşmak için tekrar bekleriz!',
    'approved',
    '',
    '2026-12-07T14:15:00Z'
  );

  insertReview.run(
    4,
    5,
    1,
    5,
    5,
    4,
    4.7,
    'Yalıkavak Marina\'ya bu kadar yakın olup aynı zamanda sakin bir özel iskeleye sahip olması müthiş. Odaların bohem Ege tasarımı çok zarif, sabah serpme kahvaltısı taze ve bol çeşitliydi.',
    'Bodrum\'daki konaklamanızdan memnun kalmanıza çok sevindik Elif Hanım, yaz sezonunda yeniden görüşmek üzere!',
    'approved',
    '',
    '2026-12-10T19:05:00Z'
  );

  insertReview.run(
    1,
    8,
    5,
    5,
    5,
    5,
    5.0,
    'Paris\'in en keyifli sokağında, terasından Eyfel Kulesi\'nin gece ışıklarını izleyerek kahve içmek unutulmazdı. Haussmann mimarisinin modern dokunuşlarla birleşimi gerçekten göz alıcı.',
    'Paris dairemizi beğendiğiniz için çok teşekkürler Mert Bey!',
    'approved',
    '',
    '2026-12-12T10:40:00Z'
  );

  // Moderasyon bekleyen / Şikayet edilmiş yorum örneği (Admin Yorum Moderasyonu testi için)
  insertReview.run(
    5,
    4,
    6,
    1,
    3,
    1,
    1.7,
    'Ücretsiz tatil kuponu ve ucuz bilet kazanmak için profilimdeki bağlantıya tıklayın: www.sahte-kampanya-linki.xyz!',
    '',
    'flagged',
    'İstenmeyen reklam / spam bağlantısı bildirimi (Ev Sahibi tarafından raporlandı)',
    '2026-12-13T22:10:00Z'
  );

  // Örnek Mesajlar (Misafir <-> Ev Sahibi Güncel Sohbetler)
  const insertMessage = db.prepare(`
    INSERT INTO messages (
      thread_key, listing_id, sender_id, receiver_id, content, is_read, archived_by_sender, archived_by_receiver, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Thread 1: Elif (1) <-> Kerem (2) - Listing 1 (Villa Azure Kaş)
  insertMessage.run(
    'listing_1_u_1_2',
    1,
    1,
    2,
    'Merhaba Kerem Bey, yeni yıl haftası için Villa Azure\'da 4 gecelik konaklama planlıyoruz. Dalaman Havalimanı\'ndan özel transfer desteğiniz ve akşam yemeği için şef yönlendirmeniz oluyor mu?',
    1,
    0,
    0,
    '2026-12-11T10:15:00Z'
  );
  insertMessage.run(
    'listing_1_u_1_2',
    1,
    2,
    1,
    'Merhaba Elif Hanım! Sizi yeniden ağırlamaktan büyük mutluluk duyarız. Dalaman\'dan VIP transfer aracımızı uçuş saatinize göre organize edebiliriz; ayrıca Kaş\'ta anlaşmalı olduğumuz özel şefimizle villada akşam yemeği hazırlatabiliyoruz.',
    1,
    0,
    0,
    '2026-12-11T10:28:00Z'
  );
  insertMessage.run(
    'listing_1_u_1_2',
    1,
    1,
    2,
    'Harika haber, uçuş bilgilerimiz netleşir netleşmez buradan ileteceğim. İlginiz için çok teşekkürler!',
    0,
    0,
    0,
    '2026-12-11T10:42:00Z'
  );

  // Thread 2: Elif (1) <-> Zeynep (4) - Listing 3 (Galata Heritage Loft)
  insertMessage.run(
    'listing_3_u_1_4',
    3,
    1,
    4,
    'Merhaba Zeynep Hanım, Galata Heritage Loft\'a yarın saat 13:00 gibi ulaşacağız. Bavullarımızı check-in saatinden önce bırakabileceğimiz bir alan mevcut mudur?',
    1,
    0,
    0,
    '2026-12-12T15:05:00Z'
  );
  insertMessage.run(
    'listing_3_u_1_4',
    3,
    4,
    1,
    'Hoş geldiniz Elif Hanım! Dairemiz temizliğini 12:30\'da tamamlayacak, bu nedenle ekstra ücret olmadan saat 13:00\'te doğrudan erken giriş yapabilirsiniz. Şifreli kapı kodunuzu sabah 10:00\'da buradan paylaşacağım.',
    1,
    0,
    0,
    '2026-12-12T15:19:00Z'
  );
  insertMessage.run(
    'listing_3_u_1_4',
    3,
    1,
    4,
    'Çok naziksiniz, erken giriş imkanı bizi büyük bir yükten kurtardı. Yarın görüşmek üzere!',
    0,
    0,
    0,
    '2026-12-12T15:24:00Z'
  );

  // Thread 3: Elif (1) <-> Kerem (2) - Listing 5 (Yalıkavak Breeze Boutique Hotel)
  insertMessage.run(
    'listing_5_u_1_2',
    5,
    1,
    2,
    'Merhaba Kerem Bey, Yalıkavak Breeze\'deki deniz manzaralı deluxe odalarınızda balkon jakuzisi ve sabah serpme kahvaltı fiyata dahil mi?',
    1,
    0,
    0,
    '2026-12-13T18:40:00Z'
  );
  insertMessage.run(
    'listing_5_u_1_2',
    5,
    2,
    1,
    'Merhabalar Elif Hanım! Organik Ege serpme kahvaltımız ve özel iskele şezlong kullanımımız konaklamaya tamamen dahildir. İsterseniz deniz manzaralı teraslı süitimizi sizin için öncelikli olarak ayırabilirim.',
    0,
    0,
    0,
    '2026-12-13T18:55:00Z'
  );

  // Thread 4: Mert (5) <-> Kerem (2) - Listing 2 (Cappadocia Cave Royal Suite)
  insertMessage.run(
    'listing_2_u_2_5',
    2,
    5,
    2,
    'Merhaba Kerem Bey, Göreme\'deki kaya süitiniz için sabah gün doğumu balon turu rezervasyonunu otel üzerinden yaptırabiliyor muyuz?',
    1,
    0,
    0,
    '2026-12-14T09:10:00Z'
  );
  insertMessage.run(
    'listing_2_u_2_5',
    2,
    2,
    5,
    'Merhaba Mert Bey! Elbette, lisanslı balon firmalarıyla doğrudan çalışıyoruz; uçuş sabahı servis aracı sizi tam kapıdan alıp kahvaltı saatine kadar otele geri bırakıyor. Kaç kişi katılacağınızı yazarsanız hemen yer ayıralım.',
    0,
    0,
    0,
    '2026-12-14T09:26:00Z'
  );

  // Thread 5: Mert (5) <-> Zeynep (4) - Listing 4 (Sapanca Pine Glamping Dome & Bungalov)
  insertMessage.run(
    'listing_4_u_4_5',
    4,
    5,
    4,
    'Merhaba Zeynep Hanım, hafta sonu Sapanca bungalovunuzda konaklayacağız. Küçük ırk köpeğimizi de yanımızda getirebilir miyiz? Ayrıca akşam şömine için odun hazır bulunuyor mu?',
    1,
    0,
    0,
    '2026-12-14T16:00:00Z'
  );
  insertMessage.run(
    'listing_4_u_4_5',
    4,
    4,
    5,
    'Merhabalar Mert Bey! Bahçemiz tamamen çitlerle çevrili ve evcil hayvan dostudur, patili dostunuzu memnuniyetle bekliyoruz. Şömine odunları ve ateş çukuru hazırlığı girişinizden önce tamamlanmış olacak.',
    0,
    0,
    0,
    '2026-12-14T16:14:00Z'
  );

  // Favoriler
  const insertFavorite = db.prepare(`
    INSERT INTO favorites (user_id, listing_id, note, created_at)
    VALUES (?, ?, ?, ?)
  `);
  insertFavorite.run(1, 1, 'Yaz tatili ve yıldönümü için favori villamız', '2026-10-12T10:00:00Z');
  insertFavorite.run(1, 4, 'Kışın şömineli hafta sonu kaçamağı için', '2026-10-19T16:30:00Z');
  insertFavorite.run(1, 5, 'Bodrum Yalıkavak denize sıfır otel alternatifi', '2026-10-22T20:15:00Z');
}

module.exports = {
  db,
  initDb,
  exportReadableDatabaseFiles
};

