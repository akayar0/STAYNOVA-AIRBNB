// StayNova Yerel Yedek Motoru (Sunucu çalışmadığında veya file:// ile doğrudan açıldığında tüm API uçlarını tarayıcıda çalıştırır)
(function () {
  const STORAGE_KEY = 'staynova_local_db_v1';

  function getInitialLocalDb() {
    const defaultPrefs = {
      currency: 'TRY',
      language: 'tr-TR',
      emailNotifications: true,
      smsNotifications: true,
      marketingNotifications: false
    };

    const users = [
      {
        id: 1,
        name: 'Elif Kaya',
        email: 'misafir@staynova.com',
        password: '123456',
        role: 'guest',
        phone: '+90 532 410 22 88',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        bio: 'Mimari tasarım meraklısı ve butik otel gezgini. Ege ve Akdeniz koylarını keşfetmeyi seviyorum.',
        city: 'İstanbul',
        preferences: { ...defaultPrefs },
        status: 'active',
        createdAt: '2026-02-14T10:15:00Z'
      },
      {
        id: 2,
        name: 'Kerem Arslan (Süper Ev Sahibi)',
        email: 'evsahibi@staynova.com',
        password: '123456',
        role: 'host',
        phone: '+90 544 892 19 05',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
        bio: '10 yılı aşkın süredir Kaş, Bodrum ve Kapadokya bölgelerinde butik otel ve lüks taş villa işletmeciliği yapıyorum.',
        city: 'Antalya',
        preferences: { ...defaultPrefs },
        status: 'active',
        createdAt: '2026-01-10T09:00:00Z'
      },
      {
        id: 3,
        name: 'Selim Demir (Sistem Yöneticisi)',
        email: 'admin@staynova.com',
        password: '123456',
        role: 'admin',
        phone: '+90 530 900 00 01',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
        bio: 'StayNova Otel & Airbnb Platformu Baş Yöneticisi ve Güvenlik Denetçisi.',
        city: 'Ankara',
        preferences: { ...defaultPrefs },
        status: 'active',
        createdAt: '2026-01-01T08:00:00Z'
      },
      {
        id: 4,
        name: 'Zeynep Yalçın (Otel & Bungalov)',
        email: 'zeynep@staynova.com',
        password: '123456',
        role: 'host',
        phone: '+90 535 712 44 90',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
        bio: 'İstanbul Boğaz hattı tasarım daireler ve Sapanca göl manzaralı ısıtmalı havuzlu bungalovların işletmecisiyim.',
        city: 'İstanbul',
        preferences: { ...defaultPrefs },
        status: 'active',
        createdAt: '2026-03-05T11:30:00Z'
      },
      {
        id: 5,
        name: 'Mert Çelik',
        email: 'mert@staynova.com',
        password: '123456',
        role: 'guest',
        phone: '+90 533 678 12 34',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
        bio: 'Yazılım mühendisi ve uzaktan çalışan dijital göçebe.',
        city: 'İzmir',
        preferences: { ...defaultPrefs },
        status: 'active',
        createdAt: '2026-04-19T14:20:00Z'
      },
      {
        id: 6,
        name: 'Burak Şahin',
        email: 'burak@staynova.com',
        password: '123456',
        role: 'guest',
        phone: '+90 555 111 22 33',
        avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80',
        bio: 'Seyahat sever.',
        city: 'Bursa',
        preferences: { ...defaultPrefs },
        status: 'suspended',
        createdAt: '2026-05-12T16:40:00Z'
      }
    ];

    const listings = [
      {
        id: 1,
        hostId: 2,
        title: 'Villa Azure: Meis Adası Manzaralı Sonsuzluk Havuzlu Lüks Taş Villa',
        description: 'Kaş Çukurbağ Yarımadası\'nda kesintisiz Akdeniz ve Meis Adası manzarasına hakim, özel ısıtmalı sonsuzluk havuzu, jakuzili süit yatak odaları, tam donanımlı gurme mutfağı ve geniş güneşlenme terasıyla unutulmaz bir tatil deneyimi sunar.',
        propertyType: 'villa',
        categoryLabel: 'Müstakil Villa',
        city: 'Antalya',
        district: 'Kaş',
        neighborhood: 'Çukurbağ Yarımadası',
        address: 'Çukurbağ Yarımadası İnönü Cad. No:42 Kaş / Antalya',
        lat: 36.1912,
        lng: 29.6154,
        basePrice: 8500,
        discountPrice: 6496,
        discountNote: 'Kısa Süreli İndirim',
        cleaningFee: 1250,
        maxAdults: 6,
        maxChildren: 2,
        bedrooms: 3,
        beds: 4,
        bathrooms: 3,
        amenities: ['wifi', 'pool', 'ac', 'parking', 'kitchen', 'sea_view', 'jacuzzi', 'washer', 'workspace'],
        photos: [
          { id: 'p1', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', caption: 'Gece Aydınlatmalı Sonsuzluk Havuzu ve Teras', isCover: true },
          { id: 'p2', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', caption: 'Panoramik Deniz Manzaralı Dış Cephe', isCover: false },
          { id: 'p3', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', caption: 'Modern Açık Plan Salon & Gurme Mutfak', isCover: false }
        ],
        seasonalMultipliers: [
          { id: 's1', label: 'Kasım Ara Tatil Dönemi', startDate: '2026-11-01', endDate: '2026-11-15', multiplier: 1.15 },
          { id: 's2', label: 'Yılbaşı Özel Haftası', startDate: '2026-12-25', endDate: '2027-01-04', multiplier: 1.40 }
        ],
        blockedDates: ['2026-11-05', '2026-11-06'],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı - Süper Ev Sahibi Mülkü',
        createdAt: '2026-01-20T12:00:00Z'
      },
      {
        id: 2,
        hostId: 2,
        title: 'Cappadocia Cave Royal Suite: Balon Manzaralı Özel Teraslı Kaya Otel Odası',
        description: 'Göreme\'nin kalbinde bin yıllık doğal tüf kayalara oyulmuş kemerli mimariye sahip kral süiti. Sabah gün doğumunda yüzlerce sıcak hava balonunu özel terasınızdan veya taş şömineli jakuzinizden izleyebilirsiniz.',
        propertyType: 'otel_odasi',
        categoryLabel: 'Butik Otel Odası',
        city: 'Nevşehir',
        district: 'Göreme',
        neighborhood: 'Aydınlı Mahallesi',
        address: 'Aydınlı Mah. Görceli Sok. No:18 Göreme / Nevşehir',
        lat: 38.6431,
        lng: 34.8289,
        basePrice: 6200,
        discountPrice: 4196,
        discountNote: 'Kasım İndirimi',
        cleaningFee: 500,
        maxAdults: 2,
        maxChildren: 1,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        amenities: ['wifi', 'ac', 'parking', 'jacuzzi', 'breakfast', 'reception_24h', 'fireplace', 'workspace'],
        photos: [
          { id: 'p21', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80', caption: 'Kemerli Taş Süit ve Jakuzi Alanı', isCover: true },
          { id: 'p22', url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', caption: 'Gün Doğumu Balon Manzaralı Otel Terası', isCover: false }
        ],
        seasonalMultipliers: [{ id: 's21', label: 'Sonbahar Balon Festivali', startDate: '2026-11-01', endDate: '2026-11-30', multiplier: 1.20 }],
        blockedDates: ['2026-11-12'],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-02-01T15:30:00Z'
      },
      {
        id: 3,
        hostId: 4,
        title: 'Galata Heritage Loft: Tarihi Yarımada ve Boğaz Manzaralı Tasarım Teras Daire',
        description: 'Galata Kulesi\'ne yalnızca 150 metre yürüme mesafesinde, 19. yüzyıldan kalma restore edilmiş tarihi binanın en üst katında yer alan yüksek tavanlı tasarım loft daire.',
        propertyType: 'daire',
        categoryLabel: 'Rezidans & Daire',
        city: 'İstanbul',
        district: 'Beyoğlu',
        neighborhood: 'Bereketzade / Galata',
        address: 'Bereketzade Mah. Büyük Hendek Cad. No:27 Kat:5 Beyoğlu / İstanbul',
        lat: 41.0256,
        lng: 28.9742,
        basePrice: 4400,
        cleaningFee: 750,
        maxAdults: 4,
        maxChildren: 1,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        amenities: ['wifi', 'ac', 'kitchen', 'sea_view', 'washer', 'workspace'],
        photos: [
          { id: 'p31', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', caption: 'Yüksek Tavanlı Galata Tasarım Salon', isCover: true },
          { id: 'p32', url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80', caption: 'Modern Mutfak ve Yemek Alanı', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'orta',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-03-10T10:00:00Z'
      },
      {
        id: 4,
        hostId: 4,
        title: 'Sapanca Pine Glamping Dome & Bungalov: Isıtmalı Havuzlu & Odun Şömineli',
        description: 'Sapanca Kırkpınar ormanlarının içinde, tamamen izole müstakil bahçeli, dört mevsim 32 derece sıcaklığa sahip ısıtmalı havuzlu, döküm odun şömineli lüks üçgen bungalov.',
        propertyType: 'bungalov',
        categoryLabel: 'Doğa & Bungalov',
        city: 'Sakarya',
        district: 'Sapanca',
        neighborhood: 'Kırkpınar',
        address: 'Kırkpınar Soğuksu Mah. Meşe Sok. No:9 Sapanca / Sakarya',
        lat: 40.6914,
        lng: 30.2233,
        basePrice: 4900,
        cleaningFee: 600,
        maxAdults: 3,
        maxChildren: 2,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        amenities: ['wifi', 'pool', 'ac', 'parking', 'kitchen', 'jacuzzi', 'breakfast', 'fireplace', 'pet_friendly'],
        photos: [
          { id: 'p41', url: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=1200&q=80', caption: 'Orman İçi Ahşap Üçgen Bungalov ve Havuz', isCover: true },
          { id: 'p42', url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80', caption: 'Şömineli Sıcak Ahşap İç Mekan', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: ['2026-11-20', '2026-11-21'],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-03-22T14:15:00Z'
      },
      {
        id: 5,
        hostId: 2,
        title: 'Yalıkavak Breeze Boutique Hotel: Özel İskeleli Deluxe Deniz Manzaralı Oda',
        description: 'Bodrum Yalıkavak Marina\'ya 5 dakika mesafede, özel beyaz kumlu plajı ve ahşap iskelesi bulunan yetişkin konseptli tasarım butik otel odası.',
        propertyType: 'otel_odasi',
        categoryLabel: 'Butik Otel Odası',
        city: 'Muğla',
        district: 'Bodrum',
        neighborhood: 'Yalıkavak',
        address: 'Yalıkavak Mah. Çökertme Cad. No:64 Bodrum / Muğla',
        lat: 37.1084,
        lng: 27.2891,
        basePrice: 7100,
        cleaningFee: 600,
        maxAdults: 2,
        maxChildren: 0,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        amenities: ['wifi', 'pool', 'ac', 'parking', 'sea_view', 'breakfast', 'reception_24h', 'gym'],
        photos: [
          { id: 'p51', url: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80', caption: 'Yalıkavak Koy Manzaralı Havuz', isCover: true }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'kati',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-02T09:45:00Z'
      },
      {
        id: 6,
        hostId: 2,
        title: 'Alaçatı Windsurf Co-Living: Rüzgar Sörfü Okuluna Yakın Paylaşımlı Tasarım Oda',
        description: 'Alaçatı Hacımemiş\'te tarihi cumbalı taş konak içerisinde sörfçüler, gezginler ve uzaktan çalışanlar için tasarlanmış 4 kişilik ferah paylaşımlı oda.',
        propertyType: 'paylasimli_oda',
        categoryLabel: 'Paylaşımlı Oda',
        city: 'İzmir',
        district: 'Çeşme',
        neighborhood: 'Alaçatı',
        address: 'Alaçatı Mah. 12014 Sok. No:11 Çeşme / İzmir',
        lat: 38.2851,
        lng: 26.3765,
        basePrice: 1450,
        cleaningFee: 200,
        maxAdults: 2,
        maxChildren: 0,
        bedrooms: 1,
        beds: 4,
        bathrooms: 2,
        amenities: ['wifi', 'ac', 'kitchen', 'breakfast', 'workspace', 'washer'],
        photos: [
          { id: 'p61', url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80', caption: 'Ferah Tasarım Paylaşımlı Oda', isCover: true }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-18T11:20:00Z'
      },
      {
        id: 7,
        hostId: 4,
        title: 'Ayder & Pokut Cloud Chalet: Sis Denizi Manzaralı Otantik Karadeniz Dağ Evi',
        description: 'Çamlıhemşin yaylalarında 1800 metre rakımda bulut denizini izleyebileceğiniz otantik dağ evi.',
        propertyType: 'bungalov',
        categoryLabel: 'Doğa & Bungalov',
        city: 'Rize',
        district: 'Çamlıhemşin',
        neighborhood: 'Pokut Yaylası',
        address: 'Pokut Yaylası Küme Evleri No:14 Çamlıhemşin / Rize',
        lat: 40.9612,
        lng: 41.0189,
        basePrice: 3800,
        cleaningFee: 450,
        maxAdults: 4,
        maxChildren: 2,
        bedrooms: 2,
        beds: 3,
        bathrooms: 1,
        amenities: ['wifi', 'parking', 'kitchen', 'breakfast', 'fireplace', 'pet_friendly'],
        photos: [
          { id: 'p71', url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1200&q=80', caption: 'Bulut Denizi Manzaralı Ahşap Yayla Evi', isCover: true }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'orta',
        status: 'pending_approval',
        moderationNote: 'Yeni eklendi, admin moderasyon onayı bekliyor.',
        createdAt: '2026-10-28T17:00:00Z'
      },
      {
        id: 8,
        hostId: 2,
        title: 'Le Marais Designer Penthouse: Eyfel Kulesi ve Paris Çatıları Manzaralı Teraslı Daire',
        description: 'Paris\'in kalbi tarihi Le Marais bölgesinde, Haussmann mimarisine sahip binanın teras katında yer alan lüks loft. Özel terasından Eyfel Kulesi ve Paris çatıları izlenebilir. Louvre Müzesi ve Seine Nehri\'ne yürüme mesafesindedir.',
        propertyType: 'daire',
        categoryLabel: 'Rezidans & Daire',
        city: 'Paris',
        district: 'Le Marais',
        neighborhood: 'Rue des Rosiers',
        address: 'Rue des Rosiers No:14, 75004 Paris / Fransa',
        lat: 48.8575,
        lng: 2.3588,
        basePrice: 9400,
        cleaningFee: 1100,
        maxAdults: 4,
        maxChildren: 1,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        amenities: ['wifi', 'ac', 'kitchen', 'workspace', 'washer', 'breakfast'],
        photos: [
          { id: 'p81', url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80', caption: 'Paris Eyfel Kulesi ve Şehir Silüeti', isCover: true },
          { id: 'p82', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', caption: 'Tavan Pencereli Aydınlık Salon', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-01T10:00:00Z'
      },
      {
        id: 9,
        hostId: 2,
        title: 'Colosseo Imperial Suite: Kolezyum Manzaralı Tarihi İtalyan Butik Oteli',
        description: 'Roma Monti bölgesinde, Antik Kolezyum\'a sadece 200 metre mesafede yer alan restore edilmiş 18. yüzyıl sarayında lüks butik süit. Sabahları İtalyan espressosu eşliğinde antik Roma manzarası ve jakuzili kral dairesi konforu sunar.',
        propertyType: 'otel_odasi',
        categoryLabel: 'Butik Otel Odası',
        city: 'Roma',
        district: 'Monti',
        neighborhood: 'Via dei Fori',
        address: 'Via dei Fori Imperiali No:22, 00184 Roma / İtalya',
        lat: 41.8902,
        lng: 12.4922,
        basePrice: 8600,
        cleaningFee: 700,
        maxAdults: 2,
        maxChildren: 1,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        amenities: ['wifi', 'ac', 'jacuzzi', 'breakfast', 'reception_24h', 'workspace'],
        photos: [
          { id: 'p91', url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80', caption: 'Roma Kolezyumu ve Gün Batımı', isCover: true },
          { id: 'p92', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80', caption: 'Jakuzili İtalyan Mermer Süit', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-05T11:00:00Z'
      },
      {
        id: 10,
        hostId: 2,
        title: 'Oia Sunset Cave Villa: Sonsuzluk Havuzlu & Kaldera Manzaralı Beyaz Taş Villa',
        description: 'Santorini Oia falezlerinde, Ege Denizi ve volkanik kalderaya bakan bembeyaz kiklad mimarisine sahip lüks kaya villa. Dünyaca ünlü Oia gün batımını özel ısıtmalı sonsuzluk havuzunuzdan izleyebilirsiniz.',
        propertyType: 'villa',
        categoryLabel: 'Müstakil Villa',
        city: 'Santorini',
        district: 'Oia',
        neighborhood: 'Kaldera Falezleri',
        address: 'Oia Caldera Cliffside No:7, 84702 Santorini / Yunanistan',
        lat: 36.4618,
        lng: 25.3753,
        basePrice: 13800,
        cleaningFee: 1400,
        maxAdults: 4,
        maxChildren: 2,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        amenities: ['wifi', 'pool', 'ac', 'sea_view', 'jacuzzi', 'breakfast', 'kitchen'],
        photos: [
          { id: 'p101', url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80', caption: 'Santorini Kaldera Sonsuzluk Havuzu', isCover: true },
          { id: 'p102', url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80', caption: 'Bembeyaz Kiklad Mimarisi ve Ege Denizi', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'kati',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-10T12:00:00Z'
      },
      {
        id: 11,
        hostId: 4,
        title: 'Shinjuku Sky Residence: Fuji Dağı & Şehir Işıkları Manzaralı Tasarım Penthouse',
        description: 'Tokyo Shinjuku\'nun en prestijli kulesinde, Japon minimalist mimarisi ve akıllı ev teknolojileriyle donatılmış tasarım rezidans. Açık havalarda Fuji Dağı\'nı, geceleri ise Tokyo\'nun büyüleyici neon silüetini izleyebilirsiniz.',
        propertyType: 'daire',
        categoryLabel: 'Rezidans & Daire',
        city: 'Tokyo',
        district: 'Shinjuku',
        neighborhood: 'Kabukicho',
        address: '2 Chome Kabukicho, Shinjuku City, Tokyo 160-0021 / Japonya',
        lat: 35.6938,
        lng: 139.7034,
        basePrice: 11500,
        cleaningFee: 1200,
        maxAdults: 3,
        maxChildren: 1,
        bedrooms: 2,
        beds: 2,
        bathrooms: 1,
        amenities: ['wifi', 'ac', 'kitchen', 'workspace', 'gym', 'washer'],
        photos: [
          { id: 'p111', url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80', caption: 'Tokyo Kuleleri ve Şehir Manzarası', isCover: true },
          { id: 'p112', url: 'https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=1200&q=80', caption: 'Modern Japon Tasarım Salon', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-12T14:00:00Z'
      },
      {
        id: 12,
        hostId: 2,
        title: 'Palm Jumeirah Royal Beachfront Villa: Özel Plajlı & Sonsuzluk Havuzlu Ultra Lüks Villa',
        description: 'Dubai Palm Jumeirah yapay adasının Frond bölgesinde, Basra Körfezi\'ne sıfır özel beyaz kumlu plajı, özel sonsuzluk havuzu ve Burj Al Arab manzaralı terasıyla ultra lüks müstakil villa.',
        propertyType: 'villa',
        categoryLabel: 'Müstakil Villa',
        city: 'Dubai',
        district: 'Palm Jumeirah',
        neighborhood: 'Frond K',
        address: 'Palm Jumeirah Frond K Villa 18, Dubai / BAE',
        lat: 25.1124,
        lng: 55.1389,
        basePrice: 18500,
        cleaningFee: 1800,
        maxAdults: 8,
        maxChildren: 3,
        bedrooms: 4,
        beds: 5,
        bathrooms: 4,
        amenities: ['wifi', 'pool', 'ac', 'parking', 'kitchen', 'sea_view', 'jacuzzi', 'gym'],
        photos: [
          { id: 'p121', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', caption: 'Özel Havuzlu Palmiye Adası Villası', isCover: true },
          { id: 'p122', url: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?auto=format&fit=crop&w=1200&q=80', caption: 'Basra Körfezi Özel Kumsal Alanı', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'kati',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-15T16:00:00Z'
      },
      {
        id: 13,
        hostId: 4,
        title: 'Manhattan Central Park Loft: Özel Teraslı & Şehir Manzaralı Çatı Katı Rezidans',
        description: 'Manhattan Upper West Side\'da, Central Park\'a adım mesafesinde yüksek tavanlı, tuğla duvarlı otantik New York loft dairesi. Şehir silüeti manzaralı özel çatı terası ve gurme mutfağı mevcuttur.',
        propertyType: 'daire',
        categoryLabel: 'Rezidans & Daire',
        city: 'New York',
        district: 'Manhattan',
        neighborhood: 'Upper West Side',
        address: 'Central Park West & 72nd St, New York, NY 10023 / ABD',
        lat: 40.7769,
        lng: -73.9749,
        basePrice: 13200,
        cleaningFee: 1300,
        maxAdults: 4,
        maxChildren: 1,
        bedrooms: 2,
        beds: 2,
        bathrooms: 2,
        amenities: ['wifi', 'ac', 'kitchen', 'workspace', 'fireplace', 'washer'],
        photos: [
          { id: 'p131', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', caption: 'Manhattan Tasarım Çatı Katı', isCover: true },
          { id: 'p132', url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80', caption: 'New York Şehir Silüeti', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'orta',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-18T15:00:00Z'
      },
      {
        id: 14,
        hostId: 2,
        title: 'Kensington Georgian Townhouse: Özel Bahçeli Klasik İngiliz Tasarım Rezidansı',
        description: 'Londra\'nın seçkin Kensington semtinde, Hyde Park ve Royal Albert Hall\'a yakın, Viktorya dönemi şömineleri ve yemyeşil özel İngiliz bahçesiyle restore edilmiş lüks konaklama.',
        propertyType: 'daire',
        categoryLabel: 'Rezidans & Daire',
        city: 'Londra',
        district: 'Kensington',
        neighborhood: 'Church Street',
        address: 'Kensington Church Street No:36, London W8 4LA / İngiltere',
        lat: 51.5033,
        lng: -0.1932,
        basePrice: 12400,
        cleaningFee: 1100,
        maxAdults: 4,
        maxChildren: 2,
        bedrooms: 3,
        beds: 3,
        bathrooms: 2,
        amenities: ['wifi', 'ac', 'kitchen', 'fireplace', 'washer', 'workspace'],
        photos: [
          { id: 'p141', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', caption: 'Klasik İngiliz Salonu ve Şömine', isCover: true },
          { id: 'p142', url: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=80', caption: 'Kensington Tarihi Sokaklar', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-20T10:00:00Z'
      },
      {
        id: 15,
        hostId: 4,
        title: 'Eixample Art Nouveau Apartment: Sagrada Familia Manzaralı Geniş Teraslı Daire',
        description: 'Barselona Eixample bölgesinde, Antoni Gaudí\'nin Sagrada Familia bazilikasına bakan geniş balkonlu, mozaik zeminli ve otantik Katalan tonozlu tavanlara sahip ferah sanatçı dairesi.',
        propertyType: 'daire',
        categoryLabel: 'Rezidans & Daire',
        city: 'Barselona',
        district: 'Eixample',
        neighborhood: 'Carrer de Mallorca',
        address: 'Carrer de Mallorca No:240, 08013 Barcelona / İspanya',
        lat: 41.4036,
        lng: 2.1744,
        basePrice: 7900,
        cleaningFee: 800,
        maxAdults: 5,
        maxChildren: 2,
        bedrooms: 3,
        beds: 3,
        bathrooms: 2,
        amenities: ['wifi', 'ac', 'kitchen', 'workspace', 'washer', 'breakfast'],
        photos: [
          { id: 'p151', url: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1200&q=80', caption: 'Sagrada Familia ve Barselona Çatıları', isCover: true },
          { id: 'p152', url: 'https://images.unsplash.com/photo-1502005229762-ee1b2b8ab98f?auto=format&fit=crop&w=1200&q=80', caption: 'Ferah Katalan Terası ve Salon', isCover: false }
        ],
        seasonalMultipliers: [],
        blockedDates: [],
        cancellationPolicy: 'esnek',
        status: 'active',
        moderationNote: 'Onaylandı',
        createdAt: '2026-04-22T13:00:00Z'
      }
    ];

    if (typeof window !== 'undefined' && Array.isArray(window.EXTENDED_LISTINGS)) {
      const existingIds = new Set(listings.map(l => l.id));
      window.EXTENDED_LISTINGS.forEach(item => {
        if (!existingIds.has(item.id)) {
          listings.push(item);
        }
      });
    }

    const reservations = [
      {
        id: 1,
        reservationCode: 'STN-2026-1042',
        listingId: 1,
        guestId: 1,
        hostId: 2,
        checkIn: '2026-09-18',
        checkOut: '2026-09-22',
        nights: 4,
        adults: 2,
        children: 0,
        nightlyBreakdown: [],
        accommodationTotal: 34000,
        cleaningFee: 1250,
        serviceFee: 4080,
        taxAmount: 3525,
        totalPrice: 42855,
        hostNetPayout: 31725,
        status: 'completed',
        cancellationReason: '',
        refundAmount: 0,
        guestNote: 'Balayı yıldönümümüz için geliyoruz.',
        createdAt: '2026-09-02T14:22:00Z',
        payment: {
          id: 1,
          transactionCode: 'TRX-884101',
          invoiceNo: 'FAT2026000101',
          amount: 42855,
          refundedAmount: 0,
          hostPayout: 31725,
          platformCommission: 7605,
          taxAmount: 3525,
          cardHolder: 'ELİF KAYA',
          cardMasked: '5406 **** **** 4829',
          cardBrand: 'Mastercard',
          installments: 3,
          paymentStatus: 'paid',
          createdAt: '2026-09-02T14:23:00Z'
        }
      },
      {
        id: 2,
        reservationCode: 'STN-2026-2089',
        listingId: 2,
        guestId: 1,
        hostId: 2,
        checkIn: '2026-10-10',
        checkOut: '2026-10-13',
        nights: 3,
        adults: 2,
        children: 0,
        nightlyBreakdown: [],
        accommodationTotal: 18600,
        cleaningFee: 500,
        serviceFee: 2232,
        taxAmount: 1910,
        totalPrice: 23242,
        hostNetPayout: 17190,
        status: 'completed',
        cancellationReason: '',
        refundAmount: 0,
        guestNote: 'Balon turu için erken uyanacağız.',
        createdAt: '2026-10-01T11:10:00Z',
        payment: {
          id: 2,
          transactionCode: 'TRX-884209',
          invoiceNo: 'FAT2026000102',
          amount: 23242,
          refundedAmount: 0,
          hostPayout: 17190,
          platformCommission: 4142,
          taxAmount: 1910,
          cardHolder: 'ELİF KAYA',
          cardMasked: '5406 **** **** 4829',
          cardBrand: 'Mastercard',
          installments: 1,
          paymentStatus: 'paid',
          createdAt: '2026-10-01T11:11:00Z'
        }
      },
      {
        id: 3,
        reservationCode: 'STN-2026-3410',
        listingId: 3,
        guestId: 1,
        hostId: 4,
        checkIn: '2026-11-18',
        checkOut: '2026-11-21',
        nights: 3,
        adults: 2,
        children: 1,
        nightlyBreakdown: [],
        accommodationTotal: 13200,
        cleaningFee: 750,
        serviceFee: 1584,
        taxAmount: 1395,
        totalPrice: 16929,
        hostNetPayout: 12555,
        status: 'confirmed',
        cancellationReason: '',
        refundAmount: 0,
        guestNote: 'Akşam 19:30 giriş.',
        createdAt: '2026-10-25T16:45:00Z',
        payment: {
          id: 3,
          transactionCode: 'TRX-884512',
          invoiceNo: 'FAT2026000103',
          amount: 16929,
          refundedAmount: 0,
          hostPayout: 12555,
          platformCommission: 2979,
          taxAmount: 1395,
          cardHolder: 'ELİF KAYA',
          cardMasked: '4543 **** **** 9012',
          cardBrand: 'Visa',
          installments: 1,
          paymentStatus: 'paid',
          createdAt: '2026-10-25T16:46:00Z'
        }
      },
      {
        id: 4,
        reservationCode: 'STN-2026-4015',
        listingId: 1,
        guestId: 1,
        hostId: 2,
        checkIn: '2026-11-24',
        checkOut: '2026-11-28',
        nights: 4,
        adults: 2,
        children: 1,
        nightlyBreakdown: [],
        accommodationTotal: 25984,
        cleaningFee: 1250,
        serviceFee: 3118,
        taxAmount: 2695,
        totalPrice: 33047,
        hostNetPayout: 24200,
        status: 'confirmed',
        cancellationReason: '',
        refundAmount: 0,
        guestNote: 'Yeni kiralama yapıldı, ödemesi tamamlandı.',
        createdAt: '2026-11-04T18:30:00Z',
        payment: {
          id: 4,
          transactionCode: 'TRX-998811',
          invoiceNo: 'FAT2026000104',
          amount: 33047,
          refundedAmount: 0,
          hostPayout: 24200,
          platformCommission: 6152,
          taxAmount: 2695,
          cardHolder: 'ELİF KAYA',
          cardMasked: '5406 **** **** 4829',
          cardBrand: 'Mastercard',
          installments: 1,
          paymentStatus: 'paid',
          createdAt: '2026-11-04T18:31:00Z'
        }
      }
    ];

    const reviews = [
      {
        id: 1,
        reservationId: 1,
        listingId: 1,
        guestId: 1,
        cleanlinessRating: 5,
        locationRating: 5,
        communicationRating: 5,
        overallRating: 5.0,
        comment: 'Kaş\'taki en huzurlu tatilimizi burada geçirdik! Sabahları deniz esintisiyle uyanıp sonsuzluk havuzunda yüzmek eşsizdi. Evin her köşesi pırıl pırıl, mutfak gereçleri eksiksizdi. Kerem Bey\'in koy ve restoran önerileri tatilimize ayrı bir keyif kattı.',
        hostReply: 'Elif Hanım bu içten değerlendirmeniz bizi çok mutlu etti, Kaş\'ta kapımız size her zaman açık!',
        status: 'approved',
        reportReason: '',
        createdAt: '2026-11-28T11:20:00Z'
      },
      {
        id: 2,
        reservationId: 2,
        listingId: 2,
        guestId: 5,
        cleanlinessRating: 5,
        locationRating: 5,
        communicationRating: 5,
        overallRating: 5.0,
        comment: 'Gün doğumunda onlarca sıcak hava balonunu kendi özel terasımızdan izlemek rüya gibiydi. Doğal kaya odanın sıcak atmosferi, taş jakuzisi ve yöresel serpme kahvaltısı beklentimizin çok üzerindeydi.',
        hostReply: 'Güzel sözleriniz için çok teşekkürler Mert Bey, Kapadokya\'nın büyülü sabahlarında sizi tekrar ağırlamak isteriz!',
        status: 'approved',
        reportReason: '',
        createdAt: '2026-12-01T09:45:00Z'
      },
      {
        id: 3,
        reservationId: 3,
        listingId: 3,
        guestId: 5,
        cleanlinessRating: 5,
        locationRating: 5,
        communicationRating: 5,
        overallRating: 5.0,
        comment: 'İş seyahatim boyunca ev konforunda çalıştım. Fiber internet hızı kesintisizdi, akşamları ise çatı terasından Galata Kulesi ve Haliç manzarasına karşı dinlenmek harikaydı. Konumu sayesinde her yere yürüyerek ulaşabildim.',
        hostReply: 'Mert Bey misafirliğiniz ve nazik yorumunuz için teşekkür ederiz, İstanbul\'a yolunuz düştüğünde yine bekleriz!',
        status: 'approved',
        reportReason: '',
        createdAt: '2026-12-04T17:30:00Z'
      },
      {
        id: 4,
        reservationId: 4,
        listingId: 4,
        guestId: 5,
        cleanlinessRating: 5,
        locationRating: 4,
        communicationRating: 5,
        overallRating: 4.7,
        comment: 'Kış soğuğunda 32 derecelik ısıtmalı havuza girmek ve akşam odun şöminesi başında vakit geçirmek terapi gibiydi. Orman içinde tamamen izole, tertemiz ve huzurlu bir hafta sonu oldu.',
        hostReply: 'Güzel yorumunuz için çok teşekkür ederiz Mert Bey, dört mevsim doğayla buluşmak için tekrar bekleriz!',
        status: 'approved',
        reportReason: '',
        createdAt: '2026-12-07T14:15:00Z'
      },
      {
        id: 5,
        reservationId: 4,
        listingId: 5,
        guestId: 1,
        cleanlinessRating: 5,
        locationRating: 5,
        communicationRating: 4,
        overallRating: 4.7,
        comment: 'Yalıkavak Marina\'ya bu kadar yakın olup aynı zamanda sakin bir özel iskeleye sahip olması müthiş. Odaların bohem Ege tasarımı çok zarif, sabah serpme kahvaltısı taze ve bol çeşitliydi.',
        hostReply: 'Bodrum\'daki konaklamanızdan memnun kalmanıza çok sevindik Elif Hanım, yaz sezonunda yeniden görüşmek üzere!',
        status: 'approved',
        reportReason: '',
        createdAt: '2026-12-10T19:05:00Z'
      },
      {
        id: 6,
        reservationId: 1,
        listingId: 8,
        guestId: 5,
        cleanlinessRating: 5,
        locationRating: 5,
        communicationRating: 5,
        overallRating: 5.0,
        comment: 'Paris\'in en keyifli sokağında, terasından Eyfel Kulesi\'nin gece ışıklarını izleyerek kahve içmek unutulmazdı. Haussmann mimarisinin modern dokunuşlarla birleşimi gerçekten göz alıcı.',
        hostReply: 'Paris dairemizi beğendiğiniz için çok teşekkürler Mert Bey!',
        status: 'approved',
        reportReason: '',
        createdAt: '2026-12-12T10:40:00Z'
      },
      {
        id: 7,
        reservationId: 5,
        listingId: 4,
        guestId: 6,
        cleanlinessRating: 1,
        locationRating: 3,
        communicationRating: 1,
        overallRating: 1.7,
        comment: 'Ücretsiz tatil kuponu ve ucuz bilet kazanmak için profilimdeki bağlantıya tıklayın: www.sahte-kampanya-linki.xyz!',
        hostReply: '',
        status: 'flagged',
        reportReason: 'İstenmeyen reklam / spam bağlantısı bildirimi (Ev Sahibi tarafından raporlandı)',
        createdAt: '2026-12-13T22:10:00Z'
      }
    ];

    const messages = [
      {
        id: 1,
        threadKey: 'listing_1_u_1_2',
        listingId: 1,
        senderId: 1,
        receiverId: 2,
        content: 'Merhaba Kerem Bey, yeni yıl haftası için Villa Azure\'da 4 gecelik konaklama planlıyoruz. Dalaman Havalimanı\'ndan özel transfer desteğiniz ve akşam yemeği için şef yönlendirmeniz oluyor mu?',
        isRead: true,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-11T10:15:00Z'
      },
      {
        id: 2,
        threadKey: 'listing_1_u_1_2',
        listingId: 1,
        senderId: 2,
        receiverId: 1,
        content: 'Merhaba Elif Hanım! Sizi yeniden ağırlamaktan büyük mutluluk duyarız. Dalaman\'dan VIP transfer aracımızı uçuş saatinize göre organize edebiliriz; ayrıca Kaş\'ta anlaşmalı olduğumuz özel şefimizle villada akşam yemeği hazırlatabiliyoruz.',
        isRead: true,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-11T10:28:00Z'
      },
      {
        id: 3,
        threadKey: 'listing_1_u_1_2',
        listingId: 1,
        senderId: 1,
        receiverId: 2,
        content: 'Harika haber, uçuş bilgilerimiz netleşir netleşmez buradan ileteceğim. İlginiz için çok teşekkürler!',
        isRead: false,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-11T10:42:00Z'
      },
      {
        id: 4,
        threadKey: 'listing_3_u_1_4',
        listingId: 3,
        senderId: 1,
        receiverId: 4,
        content: 'Merhaba Zeynep Hanım, Galata Heritage Loft\'a yarın saat 13:00 gibi ulaşacağız. Bavullarımızı check-in saatinden önce bırakabileceğimiz bir alan mevcut mudur?',
        isRead: true,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-12T15:05:00Z'
      },
      {
        id: 5,
        threadKey: 'listing_3_u_1_4',
        listingId: 3,
        senderId: 4,
        receiverId: 1,
        content: 'Hoş geldiniz Elif Hanım! Dairemiz temizliğini 12:30\'da tamamlayacak, bu nedenle ekstra ücret olmadan saat 13:00\'te doğrudan erken giriş yapabilirsiniz. Şifreli kapı kodunuzu sabah 10:00\'da buradan paylaşacağım.',
        isRead: true,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-12T15:19:00Z'
      },
      {
        id: 6,
        threadKey: 'listing_3_u_1_4',
        listingId: 3,
        senderId: 1,
        receiverId: 4,
        content: 'Çok naziksiniz, erken giriş imkanı bizi büyük bir yükten kurtardı. Yarın görüşmek üzere!',
        isRead: false,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-12T15:24:00Z'
      },
      {
        id: 7,
        threadKey: 'listing_5_u_1_2',
        listingId: 5,
        senderId: 1,
        receiverId: 2,
        content: 'Merhaba Kerem Bey, Yalıkavak Breeze\'deki deniz manzaralı deluxe odalarınızda balkon jakuzisi ve sabah serpme kahvaltı fiyata dahil mi?',
        isRead: true,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-13T18:40:00Z'
      },
      {
        id: 8,
        threadKey: 'listing_5_u_1_2',
        listingId: 5,
        senderId: 2,
        receiverId: 1,
        content: 'Merhabalar Elif Hanım! Organik Ege serpme kahvaltımız ve özel iskele şezlong kullanımımız konaklamaya tamamen dahildir. İsterseniz deniz manzaralı teraslı süitimizi sizin için öncelikli olarak ayırabilirim.',
        isRead: false,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-13T18:55:00Z'
      },
      {
        id: 9,
        threadKey: 'listing_2_u_2_5',
        listingId: 2,
        senderId: 5,
        receiverId: 2,
        content: 'Merhaba Kerem Bey, Göreme\'deki kaya süitiniz için sabah gün doğumu balon turu rezervasyonunu otel üzerinden yaptırabiliyor muyuz?',
        isRead: true,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-14T09:10:00Z'
      },
      {
        id: 10,
        threadKey: 'listing_2_u_2_5',
        listingId: 2,
        senderId: 2,
        receiverId: 5,
        content: 'Merhaba Mert Bey! Elbette, lisanslı balon firmalarıyla doğrudan çalışıyoruz; uçuş sabahı servis aracı sizi tam kapıdan alıp kahvaltı saatine kadar otele geri bırakıyor. Kaç kişi katılacağınızı yazarsanız hemen yer ayıralım.',
        isRead: false,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-14T09:26:00Z'
      },
      {
        id: 11,
        threadKey: 'listing_4_u_4_5',
        listingId: 4,
        senderId: 5,
        receiverId: 4,
        content: 'Merhaba Zeynep Hanım, hafta sonu Sapanca bungalovunuzda konaklayacağız. Küçük ırk köpeğimizi de yanımızda getirebilir miyiz? Ayrıca akşam şömine için odun hazır bulunuyor mu?',
        isRead: true,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-14T16:00:00Z'
      },
      {
        id: 12,
        threadKey: 'listing_4_u_4_5',
        listingId: 4,
        senderId: 4,
        receiverId: 5,
        content: 'Merhabalar Mert Bey! Bahçemiz tamamen çitlerle çevrili ve evcil hayvan dostudur, patili dostunuzu memnuniyetle bekliyoruz. Şömine odunları ve ateş çukuru hazırlığı girişinizden önce tamamlanmış olacak.',
        isRead: false,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: '2026-12-14T16:14:00Z'
      }
    ];

    return {
      currentUserId: 1,
      users,
      listings,
      reservations,
      reviews,
      messages,
      archivedThreadsByUser: {},
      favorites: [1, 4, 5],
      reviewsMessagesRefreshedV2: true
    };
  }

  function loadLocalDb() {
    let dbObj = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dbObj = JSON.parse(raw);
    } catch (_) {}
    if (!dbObj) {
      dbObj = getInitialLocalDb();
      saveLocalDb(dbObj);
      return dbObj;
    }
    let hasChanges = false;
    if (!dbObj.reviewsMessagesRefreshedV2) {
      const freshInitial = getInitialLocalDb();
      dbObj.reviews = freshInitial.reviews;
      dbObj.messages = freshInitial.messages;
      dbObj.archivedThreadsByUser = {};
      dbObj.reviewsMessagesRefreshedV2 = true;
      hasChanges = true;
    }
    if (!dbObj.archivedThreadsByUser) {
      dbObj.archivedThreadsByUser = {};
      hasChanges = true;
    }
    if (Array.isArray(dbObj.messages)) {
      dbObj.messages.forEach(m => {
        const sId = Number(m.senderId || 1);
        const rId = Number(m.receiverId || 2);
        const lId = Number(m.listingId || 1);
        const canonicalKey = `listing_${lId}_u_${Math.min(sId, rId)}_${Math.max(sId, rId)}`;
        if (m.threadKey !== canonicalKey) {
          m.threadKey = canonicalKey;
          hasChanges = true;
        }
        if (m.isRead === undefined) {
          m.isRead = m.id === 2 ? false : true;
          hasChanges = true;
        }
      });
    }
    // Mevcut yerel veritabanında yeni eklenen küresel dünya ilanları eksikse otomatik senkronize et
    const initialListings = getInitialLocalDb().listings;
    const existingIds = new Set((dbObj.listings || []).map(l => l.id));
    initialListings.forEach(initL => {
      if (!existingIds.has(initL.id)) {
        dbObj.listings.push(initL);
        hasChanges = true;
      }
    });

    // Kullanıcı tarafından sonradan eklenen ilanlarda (id > 1000) yanlışlıkla admin (id: 3) atanmışsa
    // veya admin panelinden açıkça onaylanmadan aktif olmuşsa düzelt
    let activeHostId = 2;
    let hasLoggedHost = false;
    try {
      const jwtRaw = localStorage.getItem('staynova_jwt');
      if (jwtRaw) {
        const pStr = jwtRaw.split('.')[1];
        if (pStr) {
          const b64 = pStr.replace(/-/g, '+').replace(/_/g, '/');
          const pObj = JSON.parse(decodeURIComponent(escape(atob(b64))));
          const uid = Number(pObj.id !== undefined ? pObj.id : pObj.sub);
          const uMatch = (dbObj.users || []).find(u => Number(u.id) === uid);
          if (uMatch && uMatch.role === 'host') {
            activeHostId = Number(uMatch.id);
            hasLoggedHost = true;
          }
        }
      }
    } catch (_) {}

    if (Array.isArray(dbObj.listings)) {
      dbObj.listings.forEach(l => {
        if (Number(l.id) > 1000) {
          if ((hasLoggedHost && Number(l.hostId) !== Number(activeHostId)) || Number(l.hostId) === 3 || !l.hostId) {
            l.hostId = activeHostId;
            hasChanges = true;
          }
          if (l.status === 'active' && !l.adminApproved) {
            l.status = 'pending_approval';
            l.moderationNote = 'Moderasyon onayı bekleniyor.';
            hasChanges = true;
          }
        }
      });
    }

    if (hasChanges) {
      saveLocalDb(dbObj);
    }
    return dbObj;
  }

  function saveLocalDb(dbObj) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dbObj));
    } catch (_) {}
  }

  function getDatesBetween(checkIn, checkOut) {
    const dates = [];
    const start = new Date(`${checkIn}T00:00:00Z`);
    const end = new Date(`${checkOut}T00:00:00Z`);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return dates;
    const cur = new Date(start);
    while (cur < end) {
      dates.push(cur.toISOString().slice(0, 10));
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return dates;
  }

  function enrichLocalListing(dbObj, l) {
    const host = dbObj.users.find(u => u.id === l.hostId) || dbObj.users[1];
    const revs = dbObj.reviews.filter(rv => rv.listingId === l.id && rv.status === 'approved');
    const bookedSet = new Set();
    dbObj.reservations
      .filter(r => r.listingId === l.id && ['pending', 'confirmed'].includes(r.status))
      .forEach(r => getDatesBetween(r.checkIn, r.checkOut).forEach(d => bookedSet.add(d)));

    const bookedDates = Array.from(bookedSet).sort();
    const blockedDates = l.blockedDates || [];
    const coverPhoto = ((l.photos || []).find(p => p.isCover) || (l.photos || [])[0] || { url: '' }).url;

    const cAvg = revs.length ? Number((revs.reduce((s, r) => s + r.cleanlinessRating, 0) / revs.length).toFixed(2)) : 0;
    const lAvg = revs.length ? Number((revs.reduce((s, r) => s + r.locationRating, 0) / revs.length).toFixed(2)) : 0;
    const comAvg = revs.length ? Number((revs.reduce((s, r) => s + r.communicationRating, 0) / revs.length).toFixed(2)) : 0;
    const oAvg = revs.length ? Number((revs.reduce((s, r) => s + r.overallRating, 0) / revs.length).toFixed(2)) : 0;

    return {
      ...l,
      host,
      coverPhoto,
      bookedDates,
      unavailableDates: Array.from(new Set([...blockedDates, ...bookedDates])).sort(),
      maxGuests: l.maxAdults + l.maxChildren,
      rating: oAvg,
      reviewCount: revs.length,
      ratingBreakdown: { cleanliness: cAvg, location: lAvg, communication: comAvg, overall: oAvg },
      reviews: revs.map(rv => {
        const g = dbObj.users.find(u => u.id === rv.guestId) || dbObj.users[0];
        return { ...rv, guestName: g.name, guestAvatar: g.avatar };
      })
    };
  }

  function enrichLocalReservation(dbObj, r) {
    const l = dbObj.listings.find(item => item.id === r.listingId) || dbObj.listings[0];
    const g = dbObj.users.find(u => u.id === r.guestId) || dbObj.users[0];
    const h = dbObj.users.find(u => u.id === r.hostId) || dbObj.users[1];
    const rev = dbObj.reviews.find(rv => Number(rv.reservationId) === Number(r.id) && Number(rv.guestId) === Number(r.guestId) && Number(rv.listingId) === Number(r.listingId));
    const cover = ((l.photos || []).find(p => p.isCover) || (l.photos || [])[0] || {}).url || '';
    return {
      ...r,
      listingTitle: l.title,
      listingCity: `${l.district}, ${l.city}`,
      listingAddress: l.address,
      listingCover: cover,
      cancellationPolicy: l.cancellationPolicy || 'esnek',
      guestName: g.name,
      guestEmail: g.email,
      guestPhone: g.phone,
      guestAvatar: g.avatar,
      hostName: h.name,
      hostEmail: h.email,
      hostPhone: h.phone,
      hasReview: Boolean(rev),
      review: rev || null
    };
  }

  function makeFakeJwt(user) {
    const header = { alg: 'HS256', typ: 'JWT' };
    const payload = {
      id: user.id,
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 604800,
      iss: 'staynova-auth-service'
    };
    const token = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(unescape(encodeURIComponent(JSON.stringify(payload))))}.staynova_hs256_sig`;
    return { token, jwtInfo: { header, payload } };
  }

  const originalApi = app.api.bind(app);
  app.api = async function (path, options = {}) {
    const mergedHeaders = {
      ...(options.headers || {})
    };
    const activeToken = window.IS_ADMIN_PORTAL
      ? localStorage.getItem('staynova_admin_jwt')
      : ((this.state && this.state.token) || localStorage.getItem('staynova_jwt'));
    if (activeToken && !mergedHeaders['Authorization']) {
      mergedHeaders['Authorization'] = `Bearer ${activeToken}`;
    }
    const enrichedOptions = {
      ...options,
      headers: mergedHeaders
    };

    const isStaticHost =
      window.location.protocol === 'file:' ||
      /(?:^|\.)vercel\.app$|(?:^|\.)github\.io$|(?:^|\.)netlify\.app$/i.test(window.location.hostname || '');

    if (!isStaticHost) {
      try {
        return await originalApi(path, enrichedOptions);
      } catch (err) {
        // Statik sunucularda (Live Server, özel alan adıyla Vercel vb.) JSON dışı veya 404 yanıtında yerel yedek motoruna devret
        const shouldFallback =
          Boolean(err.isStaticFallback) ||
          !err.status ||
          (err.status === 404 && !err.isJson) ||
          (err.status === 404 && window.location.port !== '3000');
        if (!shouldFallback) throw err;
      }
    }
    const result = handleLocalApi(path, enrichedOptions);
    const method = (options.method || 'GET').toUpperCase();
    if (method !== 'GET') {
      try {
        localStorage.setItem('staynova_sync_ping', String(Date.now()));
      } catch (_) {}
    }
    return result;
  };

  function handleLocalApi(rawPath, options = {}) {
    const dbObj = loadLocalDb();
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};
    const headers = options.headers || {};
    const [pathname, queryString] = rawPath.split('?');
    const params = new URLSearchParams(queryString || '');
    let currentUser = dbObj.users.find(u => Number(u.id) === Number(dbObj.currentUserId)) || dbObj.users[0];

    // Authorization header veya aktif oturum token'ı varsa kullanıcıyı doğrudan token'dan belirle
    const fallbackToken = window.IS_ADMIN_PORTAL
      ? localStorage.getItem('staynova_admin_jwt')
      : ((typeof app !== 'undefined' && app.state && app.state.token) || localStorage.getItem('staynova_jwt'));
    const rawAuthHeader = headers['Authorization'] || (fallbackToken ? `Bearer ${fallbackToken}` : '');

    if (rawAuthHeader) {
      try {
        const parts = rawAuthHeader.split(' ');
        const token = parts[1] || parts[0];
        const payloadStr = token.split('.')[1];
        if (payloadStr) {
          const base64Std = payloadStr.replace(/-/g, '+').replace(/_/g, '/');
          const payload = JSON.parse(decodeURIComponent(escape(atob(base64Std))));
          const tokenUid = payload && (payload.id !== undefined ? payload.id : payload.sub);
          if (tokenUid !== undefined) {
            const tokenUser = dbObj.users.find(u => Number(u.id) === Number(tokenUid));
            if (tokenUser) {
              currentUser = tokenUser;
              if (!window.IS_ADMIN_PORTAL) {
                dbObj.currentUserId = tokenUser.id;
              }
            }
          }
        }
      } catch (_) {}
    } else if (!window.IS_ADMIN_PORTAL && typeof app !== 'undefined' && app.state && app.state.user) {
      const stateUser = dbObj.users.find(u => Number(u.id) === Number(app.state.user.id));
      if (stateUser) {
        currentUser = stateUser;
      }
    }

    function getAuthUser() {
      return currentUser;
    }

    if (pathname === '/api/auth/demo-login' && method === 'POST') {
      const roleMap = { guest: 1, host: 2, admin: 3 };
      const u = dbObj.users.find(item => item.id === (roleMap[body.role] || 1)) || dbObj.users[0];
      dbObj.currentUserId = u.id;
      saveLocalDb(dbObj);
      const { token, jwtInfo } = makeFakeJwt(u);
      return { message: `${u.name} (${u.role.toUpperCase()}) olarak geçiş yapıldı.`, token, jwtInfo, user: u };
    }

    if (pathname === '/api/auth/me') {
      const { jwtInfo } = makeFakeJwt(currentUser);
      return { user: currentUser, jwtInfo };
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const u = dbObj.users.find(item => item.email.toLowerCase() === String(body.email || '').toLowerCase());
      if (!u || (u.password && u.password !== String(body.password))) {
        throw new Error('E-posta adresi veya şifre hatalı.');
      }
      if (body.expectedRole && u.role !== body.expectedRole) {
        const roleNames = {
          guest: 'Misafir (Konuk)',
          host: 'Ev Sahibi / Otel İşletmesi',
          admin: 'Sistem Yöneticisi (Admin)'
        };
        throw new Error(`Bu giriş bölümü yalnızca ${roleNames[body.expectedRole] || body.expectedRole} hesapları içindir. Hesabınızın rolü (${roleNames[u.role] || u.role}) bu giriş kapısıyla uyuşmuyor.`);
      }
      if (u.status === 'banned') {
        const err = new Error('Hesabınız sistem yöneticisi tarafından kalıcı olarak engellenmiştir. Bu hesapla giriş yapılamaz; devam etmek için lütfen yeniden kayıt olunuz.');
        err.data = { banned: true, error: err.message };
        throw err;
      }
      if (u.status === 'suspended') {
        const reason = u.statusReason || 'Güvenlik ve topluluk kuralları incelemesi nedeniyle geçici olarak askıya alındı.';
        const err = new Error(`Hesabınız askıya alınmıştır. Gerekçe: ${reason}`);
        err.data = { suspended: true, reason, error: err.message };
        throw err;
      }
      if (!window.IS_ADMIN_PORTAL && u.role !== 'admin') {
        dbObj.currentUserId = u.id;
      }
      saveLocalDb(dbObj);
      const { token, jwtInfo } = makeFakeJwt(u);
      return { message: 'Giriş başarılı.', token, jwtInfo, user: u };
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      const normalizedEmail = String(body.email || '').trim().toLowerCase();
      const existingIdx = dbObj.users.findIndex(item => String(item.email || '').toLowerCase() === normalizedEmail);
      if (existingIdx >= 0) {
        if (dbObj.users[existingIdx].status === 'banned') {
          dbObj.users.splice(existingIdx, 1);
        } else {
          throw new Error('Bu e-posta adresi ile kayıtlı bir hesap zaten mevcut.');
        }
      }
      const newU = {
        id: Date.now(),
        name: body.name,
        email: body.email,
        password: body.password,
        role: body.role || 'guest',
        phone: body.phone || '',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(body.name)}&background=FF385C&color=fff`,
        bio: '',
        city: body.city || 'İstanbul',
        preferences: { currency: 'TRY', emailNotifications: true, smsNotifications: true },
        status: 'active',
        statusReason: '',
        createdAt: new Date().toISOString()
      };
      dbObj.users.push(newU);
      dbObj.currentUserId = newU.id;
      saveLocalDb(dbObj);
      const { token, jwtInfo } = makeFakeJwt(newU);
      return { message: 'Kayıt başarılı!', token, jwtInfo, user: newU };
    }

    if (pathname === '/api/auth/forgot-password') {
      return { message: 'Kod üretildi.', simulatedEmailCode: '482910' };
    }

    if (pathname === '/api/auth/reset-password') {
      return { message: 'Şifreniz sıfırlandı.' };
    }

    if (pathname === '/api/users/profile' && method === 'PUT') {
      Object.assign(currentUser, {
        name: body.name || currentUser.name,
        phone: body.phone !== undefined ? body.phone : currentUser.phone,
        city: body.city || currentUser.city,
        avatar: body.avatar || currentUser.avatar,
        bio: body.bio !== undefined ? body.bio : currentUser.bio,
        preferences: { ...(currentUser.preferences || {}), ...(body.preferences || {}) }
      });
      saveLocalDb(dbObj);
      const { token } = makeFakeJwt(currentUser);
      return { message: 'Profil güncellendi.', user: currentUser, token };
    }

    if (pathname === '/api/users/password') {
      return { message: 'Şifreniz güvenli bir şekilde güncellendi.' };
    }

    if (pathname === '/api/users/account-status') {
      return { message: 'Hesap işlemi tamamlandı.' };
    }

    if (pathname === '/api/listings' && method === 'GET') {
      let list = dbObj.listings.map(l => enrichLocalListing(dbObj, l));
      if (params.get('includeAll') !== 'true') {
        list = list.filter(l => l.status === 'active');
      }
      const loc = (params.get('location') || '').trim().toLocaleLowerCase('tr-TR');
      if (loc) {
        list = list.filter(l =>
          String(l.city || '').toLocaleLowerCase('tr-TR').includes(loc) ||
          String(l.district || '').toLocaleLowerCase('tr-TR').includes(loc) ||
          String(l.neighborhood || '').toLocaleLowerCase('tr-TR').includes(loc) ||
          String(l.title || '').toLocaleLowerCase('tr-TR').includes(loc) ||
          String(l.address || '').toLocaleLowerCase('tr-TR').includes(loc)
        );
      }
      const pType = params.get('propertyType');
      if (pType && pType !== 'all') list = list.filter(l => l.propertyType === pType);
      const adults = Number(params.get('adults') || 0);
      const children = Number(params.get('children') || 0);
      if (adults > 0 || children > 0) {
        const totalReq = adults + children;
        list = list.filter(l => l.maxAdults >= adults && l.maxGuests >= totalReq);
      }
      const maxP = Number(params.get('maxPrice') || 0);
      if (maxP > 0) list = list.filter(l => l.basePrice <= maxP);
      const am = params.get('amenities');
      if (am) {
        const reqA = am.split(',').filter(Boolean);
        list = list.filter(l => reqA.every(k => (l.amenities || []).includes(k)));
      }
      const sortBy = params.get('sortBy') || 'featured';
      if (sortBy === 'price_asc') list.sort((a, b) => a.basePrice - b.basePrice);
      else if (sortBy === 'price_desc') list.sort((a, b) => b.basePrice - a.basePrice);
      else if (sortBy === 'rating_desc') list.sort((a, b) => b.rating - a.rating);
      return { listings: list };
    }

    if (pathname.startsWith('/api/listings/') && method === 'GET') {
      const id = Number(pathname.split('/')[3]);
      const l = dbObj.listings.find(item => item.id === id);
      return { listing: enrichLocalListing(dbObj, l) };
    }

    if (pathname === '/api/listings' && method === 'POST') {
      const catMap = { villa: 'Müstakil Villa', daire: 'Rezidans & Daire', otel_odasi: 'Butik Otel Odası', bungalov: 'Doğa & Bungalov', paylasimli_oda: 'Paylaşımlı Oda' };
      const ownerId = Number(
        body.hostId ||
        (typeof app !== 'undefined' && app.state && app.state.user && app.state.user.id) ||
        (currentUser && currentUser.role !== 'admin' ? currentUser.id : 2)
      );
      const newL = {
        ...body,
        id: Date.now(),
        hostId: ownerId,
        categoryLabel: catMap[body.propertyType] || 'Konaklama',
        lat: 36.8,
        lng: 30.7,
        status: 'pending_approval',
        adminApproved: false,
        moderationNote: 'Moderasyon onayı bekleniyor.',
        createdAt: new Date().toISOString()
      };
      dbObj.listings.unshift(newL);
      saveLocalDb(dbObj);
      return {
        message: 'İlanınız kaydedildi ve yönetici moderasyon onayına gönderildi.',
        listing: enrichLocalListing(dbObj, newL)
      };
    }

    if (pathname.startsWith('/api/listings/') && method === 'PUT') {
      const id = Number(pathname.split('/')[3]);
      const idx = dbObj.listings.findIndex(item => item.id === id);
      if (idx >= 0) {
        dbObj.listings[idx] = { ...dbObj.listings[idx], ...body };
        saveLocalDb(dbObj);
      }
      return { message: 'İlan güncellendi.', listing: enrichLocalListing(dbObj, dbObj.listings[idx]) };
    }

    if (pathname.startsWith('/api/listings/') && method === 'DELETE') {
      const id = Number(pathname.split('/')[3]);
      dbObj.listings = dbObj.listings.filter(item => item.id !== id);
      saveLocalDb(dbObj);
      return { message: 'İlan silindi.' };
    }

    if (pathname === '/api/reservations/calculate' && method === 'POST') {
      const lRaw = dbObj.listings.find(item => item.id === Number(body.listingId));
      const l = enrichLocalListing(dbObj, lRaw);
      const nightsList = getDatesBetween(body.checkIn, body.checkOut);
      if (!nightsList.length) return { valid: false, error: 'Geçerli tarih seçiniz.' };
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      if (body.checkIn < todayStr) {
        return { valid: false, error: 'Bugünden önceki geçmiş bir tarihe randevu veya rezervasyon yapılamaz.' };
      }
      const conflict = nightsList.filter(d => l.unavailableDates.includes(d));
      if (conflict.length) {
        return { valid: false, conflict: true, error: `Seçilen tarihlerde (${conflict.join(', ')}) mülk dolu veya kapalıdır.` };
      }
      const effectiveNightlyPrice = (l.discountPrice && Number(l.discountPrice) < Number(l.basePrice))
        ? Number(l.discountPrice)
        : Number(l.basePrice);
      const totalPrice = nightsList.length * effectiveNightlyPrice;
      const taxAmount = Math.round(totalPrice * 0.08);
      const serviceFee = Math.round(totalPrice * 0.04);
      const cleaningFee = Math.round(totalPrice * 0.0432);
      const accommodationTotal = Math.max(0, totalPrice - taxAmount - serviceFee - cleaningFee);
      return {
        valid: true,
        nights: nightsList.length,
        nightlyBreakdown: nightsList.map(d => ({ date: d, price: effectiveNightlyPrice, multiplier: 1 })),
        accommodationTotal,
        cleaningFee,
        serviceFee,
        taxAmount,
        totalPrice,
        hostNetPayout: accommodationTotal + cleaningFee
      };
    }

    if (pathname === '/api/reservations' && method === 'GET') {
      const mode = params.get('mode') || 'guest';
      let rows = dbObj.reservations.map(r => enrichLocalReservation(dbObj, r));
      if (mode === 'host') rows = rows.filter(r => r.hostId === currentUser.id || currentUser.role === 'admin');
      else rows = rows.filter(r => r.guestId === currentUser.id || currentUser.role === 'admin');
      return { reservations: rows };
    }

    if (pathname === '/api/reservations' && method === 'POST') {
      if (body.paymentDetails && body.paymentDetails.simulateFailure) {
        throw new Error('Banka provizyon reddi: Başarısız ödeme simülasyonu.');
      }
      const calc = handleLocalApi('/api/reservations/calculate', { method: 'POST', body: JSON.stringify(body) });
      const l = dbObj.listings.find(item => item.id === Number(body.listingId));
      const newR = {
        id: Date.now(),
        reservationCode: `STN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        listingId: l.id,
        guestId: currentUser.id,
        hostId: l.hostId,
        checkIn: body.checkIn,
        checkOut: body.checkOut,
        nights: calc.nights,
        adults: body.adults,
        children: body.children,
        nightlyBreakdown: calc.nightlyBreakdown,
        accommodationTotal: calc.accommodationTotal,
        cleaningFee: calc.cleaningFee,
        serviceFee: calc.serviceFee,
        taxAmount: calc.taxAmount,
        totalPrice: calc.totalPrice,
        hostNetPayout: calc.hostNetPayout,
        status: body.instantConfirm ? 'confirmed' : 'pending',
        cancellationReason: '',
        refundAmount: 0,
        guestNote: body.guestNote || '',
        createdAt: new Date().toISOString(),
        payment: {
          id: Date.now() + 1,
          transactionCode: `TRX-${Math.floor(100000 + Math.random() * 900000)}`,
          invoiceNo: `FAT2026000${Math.floor(200 + Math.random() * 799)}`,
          amount: calc.totalPrice,
          refundedAmount: 0,
          hostPayout: calc.hostNetPayout,
          platformCommission: calc.serviceFee,
          taxAmount: calc.taxAmount,
          cardHolder: (body.paymentDetails && body.paymentDetails.cardHolder) || currentUser.name,
          cardMasked: '5406 **** **** 4829',
          cardBrand: 'Mastercard',
          installments: Number((body.paymentDetails && body.paymentDetails.installments) || 1),
          paymentStatus: 'paid',
          createdAt: new Date().toISOString()
        }
      };
      dbObj.reservations.unshift(newR);
      saveLocalDb(dbObj);
      return { message: 'Rezervasyon ve ödeme başarıyla tamamlandı!', reservation: enrichLocalReservation(dbObj, newR) };
    }

    if (pathname.startsWith('/api/reservations/') && pathname.endsWith('/status')) {
      const id = Number(pathname.split('/')[3]);
      const r = dbObj.reservations.find(item => item.id === id);
      if (r) {
        r.status = body.status;
        if (body.status === 'cancelled') {
          r.cancellationReason = body.reason || 'İptal edildi';
          r.refundAmount = r.totalPrice;
          if (r.payment) {
            r.payment.paymentStatus = 'refunded';
            r.payment.refundedAmount = r.totalPrice;
          }
        }
        saveLocalDb(dbObj);
      }
      return { message: 'Rezervasyon durumu güncellendi.', reservation: enrichLocalReservation(dbObj, r) };
    }

    if (pathname === '/api/payments') {
      const all = dbObj.reservations.map(r => enrichLocalReservation(dbObj, r));
      if (!currentUser) {
        return { guestTransactions: [], hostTransactions: [], allTransactions: [] };
      }
      const guestTransactions = all.filter(r => r.guestId === currentUser.id && r.payment);
      const hostTransactions = all.filter(r => r.hostId === currentUser.id && r.payment);
      return {
        guestTransactions,
        hostTransactions,
        allTransactions: currentUser.role === 'admin' ? all.filter(r => r.payment) : []
      };
    }

    if (pathname === '/api/reviews' && method === 'POST') {
      const r = dbObj.reservations.find(item => item.id === Number(body.reservationId));
      const overall = Number(((body.cleanlinessRating + body.locationRating + body.communicationRating) / 3).toFixed(1));
      dbObj.reviews.unshift({
        id: Date.now(),
        reservationId: r.id,
        listingId: r.listingId,
        guestId: currentUser.id,
        cleanlinessRating: body.cleanlinessRating,
        locationRating: body.locationRating,
        communicationRating: body.communicationRating,
        overallRating: overall,
        comment: body.comment,
        hostReply: '',
        status: 'approved',
        createdAt: new Date().toISOString()
      });
      saveLocalDb(dbObj);
      return { message: 'Değerlendirmeniz yayınlandı!' };
    }

    if (pathname.startsWith('/api/reviews/') && pathname.endsWith('/report')) {
      const id = Number(pathname.split('/')[3]);
      const rv = dbObj.reviews.find(item => item.id === id);
      if (rv) {
        rv.status = 'flagged';
        rv.reportReason = body.reason;
        saveLocalDb(dbObj);
      }
      return { message: 'Yorum moderasyona bildirildi.' };
    }

    if (pathname === '/api/messages' && method === 'GET') {
      if (!currentUser) return { threads: [] };
      const myId = Number(currentUser.id);
      const userMsgs = (dbObj.messages || []).filter(m =>
        Number(m.senderId) === myId || Number(m.receiverId) === myId
      );

      if (userMsgs.length === 0) {
        return { threads: [] };
      }

      if (!dbObj.archivedThreadsByUser) dbObj.archivedThreadsByUser = {};
      const threadsMap = new Map();

      userMsgs.forEach(m => {
        const sId = Number(m.senderId);
        const rId = Number(m.receiverId);
        const lId = Number(m.listingId || 1);
        const isSender = sId === myId;
        const otherId = isSender ? rId : sId;
        const uMin = Math.min(sId, rId);
        const uMax = Math.max(sId, rId);
        const tKey = `listing_${lId}_u_${uMin}_${uMax}`;

        const listing = dbObj.listings.find(item => Number(item.id) === lId) || dbObj.listings[0] || {};
        const otherUser = dbObj.users.find(u => Number(u.id) === otherId) || {
          id: otherId,
          name: 'Kullanıcı',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
          role: 'guest'
        };
        const senderUser = dbObj.users.find(u => Number(u.id) === sId) || (isSender ? currentUser : otherUser);

        const archKey = `${myId}_${tKey}`;
        const isArchived = dbObj.archivedThreadsByUser[archKey] !== undefined
          ? Boolean(dbObj.archivedThreadsByUser[archKey])
          : (isSender ? Boolean(m.archivedBySender) : Boolean(m.archivedByReceiver));

        const listingCover = (listing.photos && listing.photos[0] && listing.photos[0].url) || '';

        if (!threadsMap.has(tKey)) {
          threadsMap.set(tKey, {
            threadKey: tKey,
            listingId: listing.id || lId,
            listingTitle: listing.title || 'Konaklama İlanı',
            listingLocation: listing.district && listing.city ? `${listing.district}, ${listing.city}` : '',
            listingCover,
            counterpart: otherUser,
            archived: isArchived,
            unreadCount: 0,
            lastMessageAt: m.createdAt,
            lastMessagePreview: m.content,
            messages: []
          });
        }

        const t = threadsMap.get(tKey);
        t.lastMessageAt = m.createdAt;
        t.lastMessagePreview = m.content;
        t.archived = isArchived;
        if (!isSender && m.isRead === false) {
          t.unreadCount += 1;
        }
        t.messages.push({
          id: m.id,
          senderId: sId,
          senderName: senderUser.name,
          senderAvatar: senderUser.avatar,
          receiverId: rId,
          content: m.content,
          createdAt: m.createdAt,
          isMine: isSender
        });
      });

      const threads = Array.from(threadsMap.values()).sort((a, b) =>
        String(b.lastMessageAt || '').localeCompare(String(a.lastMessageAt || ''))
      );
      return { threads };
    }

    if (pathname === '/api/messages' && method === 'POST') {
      const sId = Number(currentUser.id);
      const rId = Number(body.receiverId);
      const lId = Number(body.listingId || 1);
      const uMin = Math.min(sId, rId);
      const uMax = Math.max(sId, rId);
      const threadKey = `listing_${lId}_u_${uMin}_${uMax}`;

      if (!dbObj.archivedThreadsByUser) dbObj.archivedThreadsByUser = {};
      dbObj.archivedThreadsByUser[`${sId}_${threadKey}`] = false;
      dbObj.archivedThreadsByUser[`${rId}_${threadKey}`] = false;

      (dbObj.messages || []).forEach(m => {
        const msId = Number(m.senderId);
        const mrId = Number(m.receiverId);
        const mlId = Number(m.listingId || 1);
        const cKey = `listing_${mlId}_u_${Math.min(msId, mrId)}_${Math.max(msId, mrId)}`;
        if (m.threadKey === threadKey || cKey === threadKey) {
          m.archivedBySender = false;
          m.archivedByReceiver = false;
        }
      });

      dbObj.messages.push({
        id: Date.now(),
        threadKey,
        listingId: lId,
        senderId: sId,
        receiverId: rId,
        content: String(body.content || '').trim(),
        isRead: false,
        archivedBySender: false,
        archivedByReceiver: false,
        createdAt: new Date().toISOString()
      });
      saveLocalDb(dbObj);
      return { message: 'Mesajınız iletildi.', threadKey };
    }

    if (pathname === '/api/messages/read' && (method === 'PUT' || method === 'POST')) {
      if (!currentUser) return { message: 'Tamam.' };
      const myId = Number(currentUser.id);
      const targetKey = body && body.threadKey ? String(body.threadKey) : null;
      (dbObj.messages || []).forEach(m => {
        const sId = Number(m.senderId);
        const rId = Number(m.receiverId);
        const lId = Number(m.listingId || 1);
        const cKey = `listing_${lId}_u_${Math.min(sId, rId)}_${Math.max(sId, rId)}`;
        if (rId === myId && (!targetKey || m.threadKey === targetKey || cKey === targetKey)) {
          m.isRead = true;
        }
      });
      saveLocalDb(dbObj);
      return { message: 'Mesajlar okundu olarak işaretlendi.' };
    }

    if (pathname.startsWith('/api/messages/thread/') && pathname.endsWith('/archive') && method === 'PUT') {
      const threadKey = decodeURIComponent(pathname.split('/')[4]);
      const isArch = Boolean(body.archived);
      const myId = Number(currentUser.id);
      if (!dbObj.archivedThreadsByUser) dbObj.archivedThreadsByUser = {};
      dbObj.archivedThreadsByUser[`${myId}_${threadKey}`] = isArch;

      (dbObj.messages || []).forEach(m => {
        const sId = Number(m.senderId);
        const rId = Number(m.receiverId);
        const lId = Number(m.listingId || 1);
        const cKey = `listing_${lId}_u_${Math.min(sId, rId)}_${Math.max(sId, rId)}`;
        if (m.threadKey === threadKey || cKey === threadKey) {
          if (sId === myId) m.archivedBySender = isArch;
          if (rId === myId) m.archivedByReceiver = isArch;
        }
      });
      saveLocalDb(dbObj);
      return {
        message: isArch ? 'Sohbet arşivlendi.' : 'Sohbet arşivden çıkarıldı.',
        archived: isArch
      };
    }

    if (pathname.startsWith('/api/messages/thread/') && method === 'DELETE') {
      const threadKey = decodeURIComponent(pathname.split('/')[4]);
      const myId = Number(currentUser.id);
      const beforeLen = (dbObj.messages || []).length;
      dbObj.messages = (dbObj.messages || []).filter(m => {
        const sId = Number(m.senderId);
        const rId = Number(m.receiverId);
        const lId = Number(m.listingId || 1);
        const cKey = `listing_${lId}_u_${Math.min(sId, rId)}_${Math.max(sId, rId)}`;
        const isParticipant = sId === myId || rId === myId;
        const matchesThread = m.threadKey === threadKey || cKey === threadKey;
        return !(isParticipant && matchesThread);
      });
      if (dbObj.archivedThreadsByUser) {
        delete dbObj.archivedThreadsByUser[`${myId}_${threadKey}`];
      }
      saveLocalDb(dbObj);
      return {
        message: 'Sohbet kalıcı olarak silindi.',
        deletedCount: Math.max(0, beforeLen - dbObj.messages.length)
      };
    }

    if (pathname === '/api/favorites' && method === 'GET') {
      const authUser = currentUser;
      if (!authUser) return { favoriteIds: [], favorites: [] };
      if (!dbObj.userFavorites) {
        dbObj.userFavorites = {};
      }
      const userFavIds = dbObj.userFavorites[authUser.id] || [];
      const favs = (dbObj.listings || []).filter(l => userFavIds.includes(l.id)).map(l => enrichLocalListing(dbObj, l));
      const validFavIds = favs.map(l => l.id);
      dbObj.userFavorites[authUser.id] = validFavIds;
      saveLocalDb(dbObj);
      return { favoriteIds: validFavIds, favorites: favs };
    }

    if (pathname === '/api/favorites/toggle' && method === 'POST') {
      const authUser = currentUser;
      if (!authUser) return { status: 401, error: 'Giriş yapınız.' };
      if (!dbObj.userFavorites) dbObj.userFavorites = {};
      if (!dbObj.userFavorites[authUser.id]) dbObj.userFavorites[authUser.id] = [];
      const userFavList = dbObj.userFavorites[authUser.id];
      const id = Number(body.listingId);
      const idx = userFavList.indexOf(id);
      let favorited = false;
      if (idx >= 0) {
        userFavList.splice(idx, 1);
        favorited = false;
      } else {
        userFavList.push(id);
        favorited = true;
      }
      saveLocalDb(dbObj);
      return { favorited, message: favorited ? 'İlan favori listenize kaydedildi!' : 'İlan favori listenizden çıkarıldı.' };
    }

    if (pathname === '/api/admin/dashboard') {
      const enrichedListings = dbObj.listings.map(l => enrichLocalListing(dbObj, l));
      const enrichedRes = dbObj.reservations.map(r => enrichLocalReservation(dbObj, r));
      const totalRev = enrichedRes.filter(r => r.status !== 'cancelled').reduce((s, r) => s + r.totalPrice, 0);
      return {
        stats: {
          totalUsers: dbObj.users.length,
          activeListingsCount: enrichedListings.filter(l => l.status === 'active').length,
          pendingListingsCount: enrichedListings.filter(l => l.status === 'pending_approval').length,
          completedReservationsCount: enrichedRes.filter(r => r.status === 'completed').length,
          activeReservationsCount: enrichedRes.filter(r => ['confirmed', 'pending'].includes(r.status)).length,
          totalReservationsCount: enrichedRes.length,
          totalRevenue: totalRev,
          platformNetCommission: Math.round(totalRev * 0.18),
          flaggedReviewsCount: dbObj.reviews.filter(rv => rv.status === 'flagged').length
        },
        monthlyAnalytics: [
          { month: 'May 2026', revenue: 48500, reservations: 4, newUsers: 18 },
          { month: 'Haz 2026', revenue: 84200, reservations: 7, newUsers: 29 },
          { month: 'Tem 2026', revenue: 142000, reservations: 11, newUsers: 44 },
          { month: 'Ağu 2026', revenue: 168500, reservations: 14, newUsers: 56 },
          { month: 'Eyl 2026', revenue: 112400, reservations: 9, newUsers: 38 },
          { month: 'Eki 2026', revenue: totalRev, reservations: enrichedRes.length, newUsers: 64 }
        ],
        users: dbObj.users,
        listings: enrichedListings,
        reservations: enrichedRes,
        reviews: dbObj.reviews.map(rv => ({
          ...rv,
          listingTitle: (dbObj.listings.find(l => l.id === rv.listingId) || {}).title || 'İlan',
          guestName: (dbObj.users.find(u => u.id === rv.guestId) || {}).name || 'Misafir'
        }))
      };
    }

    if (pathname.startsWith('/api/admin/users/')) {
      const id = Number(pathname.split('/')[4]);
      const u = dbObj.users.find(item => item.id === id);
      if (u) {
        if (body.status === 'active' && body.statusReason === undefined) {
          u.statusReason = '';
        }
        Object.assign(u, body);
      }
      saveLocalDb(dbObj);
      return { message: 'Kullanıcı hesap durumu güncellendi.' };
    }

    if (pathname.startsWith('/api/admin/listings/')) {
      const id = Number(pathname.split('/')[4]);
      const l = dbObj.listings.find(item => Number(item.id) === id);
      if (l) {
        Object.assign(l, body);
        l.adminApproved = body.status === 'active';
      }
      saveLocalDb(dbObj);
      return { message: 'İlan moderasyon durumu güncellendi.' };
    }

    if (pathname.startsWith('/api/admin/reviews/')) {
      const id = Number(pathname.split('/')[4]);
      if (body.status === 'removed') {
        dbObj.reviews = dbObj.reviews.filter(rv => rv.id !== id);
      } else {
        const rv = dbObj.reviews.find(item => item.id === id);
        if (rv) rv.status = 'approved';
      }
      saveLocalDb(dbObj);
      return { message: 'Yorum moderasyonu tamamlandı.' };
    }

    return {};
  }
})();

