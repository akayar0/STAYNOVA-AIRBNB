// ÖN YÜZ KATMAN 1: YAPILANDIRMA VE SABİTLER KATMANI (Config & Metadata Layer)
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

// TÜRKİYE'NİN 81 İLİ VE TÜM RESMİ İLÇELERİ VERİ SETİ
const TURKEY_PROVINCES_DISTRICTS = [
  { plate: '01', city: 'Adana', districts: ['Aladağ', 'Ceyhan', 'Çukurova', 'Feke', 'İmamoğlu', 'Karaisalı', 'Karataş', 'Kozan', 'Pozantı', 'Saimbeyli', 'Sarıçam', 'Seyhan', 'Tufanbeyli', 'Yumurtalık', 'Yüreğir'] },
  { plate: '02', city: 'Adıyaman', districts: ['Besni', 'Çelikhan', 'Gerger', 'Gölbaşı', 'Kahta', 'Merkez', 'Samsat', 'Sincik', 'Tut'] },
  { plate: '03', city: 'Afyonkarahisar', districts: ['Başmakçı', 'Bayat', 'Bolvadin', 'Çay', 'Çobanlar', 'Dazkırı', 'Dinar', 'Emirdağ', 'Evciler', 'Hocalar', 'İhsaniye', 'İscehisar', 'Kızılören', 'Merkez', 'Sandıklı', 'Sinanpaşa', 'Sultandağı', 'Şuhut'] },
  { plate: '04', city: 'Ağrı', districts: ['Diyadin', 'Doğubayazıt', 'Eleşkirt', 'Hamur', 'Merkez', 'Patnos', 'Taşlıçay', 'Tutak'] },
  { plate: '05', city: 'Amasya', districts: ['Göynücek', 'Gümüşhacıköy', 'Hamamözü', 'Merkez', 'Merzifon', 'Suluova', 'Taşova'] },
  { plate: '06', city: 'Ankara', districts: ['Akyurt', 'Altındağ', 'Ayaş', 'Bala', 'Beypazarı', 'Çamlıdere', 'Çankaya', 'Çubuk', 'Elmadağ', 'Etimesgut', 'Evren', 'Gölbaşı', 'Güdül', 'Haymana', 'Kahramankazan', 'Kalecik', 'Keçiören', 'Kızılcahamam', 'Mamak', 'Nallıhan', 'Polatlı', 'Pursaklar', 'Sincan', 'Şereflikoçhisar', 'Yenimahalle'] },
  { plate: '07', city: 'Antalya', districts: ['Akseki', 'Aksu', 'Alanya', 'Demre', 'Döşemealtı', 'Elmalı', 'Finike', 'Gazipaşa', 'Gündoğmuş', 'İbradı', 'Kaş', 'Kemer', 'Kepez', 'Konyaaltı', 'Korkuteli', 'Kumluca', 'Manavgat', 'Muratpaşa', 'Serik'] },
  { plate: '08', city: 'Artvin', districts: ['Ardanuç', 'Arhavi', 'Borçka', 'Hopa', 'Kemalpaşa', 'Merkez', 'Murgul', 'Şavşat', 'Yusufeli'] },
  { plate: '09', city: 'Aydın', districts: ['Bozdoğan', 'Buharkent', 'Çine', 'Didim', 'Efeler', 'Germencik', 'İncirliova', 'Karacasu', 'Karpuzlu', 'Koçarlı', 'Köşk', 'Kuşadası', 'Kuyucak', 'Nazilli', 'Söke', 'Sultanhisar', 'Yenipazar'] },
  { plate: '10', city: 'Balıkesir', districts: ['Altıeylül', 'Ayvalık', 'Balya', 'Bandırma', 'Bigadiç', 'Burhaniye', 'Dursunbey', 'Edremit', 'Erdek', 'Gömeç', 'Gönen', 'Havran', 'İvrindi', 'Karesi', 'Kepsut', 'Manyas', 'Marmara', 'Savaştepe', 'Sındırgı', 'Susurluk'] },
  { plate: '11', city: 'Bilecik', districts: ['Bozüyük', 'Gölpazarı', 'İnhisar', 'Merkez', 'Osmaneli', 'Pazaryeri', 'Söğüt', 'Yenipazar'] },
  { plate: '12', city: 'Bingöl', districts: ['Adaklı', 'Genç', 'Karlıova', 'Kiğı', 'Merkez', 'Solhan', 'Yayladere', 'Yedisu'] },
  { plate: '13', city: 'Bitlis', districts: ['Adilcevaz', 'Ahlat', 'Güroymak', 'Hizan', 'Merkez', 'Mutki', 'Tatvan'] },
  { plate: '14', city: 'Bolu', districts: ['Dörtdivan', 'Gerede', 'Göynük', 'Kıbrıscık', 'Mengen', 'Merkez', 'Mudurnu', 'Seben', 'Yeniçağa'] },
  { plate: '15', city: 'Burdur', districts: ['Ağlasun', 'Altınyayla', 'Bucak', 'Çavdır', 'Çeltikçi', 'Gölhisar', 'Karamanlı', 'Kemer', 'Merkez', ' Tefenni', 'Yeşilova'].map(s => s.trim()) },
  { plate: '16', city: 'Bursa', districts: ['Büyükorhan', 'Gemlik', 'Gürsu', 'Harmancık', 'İnegöl', 'İznik', 'Karacabey', 'Keles', 'Kestel', 'Mudanya', 'Mustafakemalpaşa', 'Nilüfer', 'Orhaneli', 'Orhangazi', 'Osmangazi', 'Yenişehir', 'Yıldırım'] },
  { plate: '17', city: 'Çanakkale', districts: ['Ayvacık', 'Bayramiç', 'Biga', 'Bozcaada', 'Çan', 'Eceabat', 'Ezine', 'Gelibolu', 'Gökçeada', 'Lapseki', 'Merkez', 'Yenice'] },
  { plate: '18', city: 'Çankırı', districts: ['Atkaracalar', 'Bayramören', 'Çerkeş', 'Eldivan', 'Ilgaz', 'Kızılırmak', 'Korgun', 'Kurşunlu', 'Merkez', 'Orta', 'Şabanözü', 'Yapraklı'] },
  { plate: '19', city: 'Çorum', districts: ['Alaca', 'Bayat', 'Boğazkale', 'Dodurga', 'İskilip', 'Kargı', 'Laçin', 'Mecitözü', 'Merkez', 'Oğuzlar', 'Ortaköy', 'Osmancık', 'Sungurlu', 'Uğurludağ'] },
  { plate: '20', city: 'Denizli', districts: ['Acıpayam', 'Babadağ', 'Baklan', 'Bekilli', 'Beyağaç', 'Bozkurt', 'Buldan', 'Çal', 'Çameli', 'Çardak', 'Çivril', 'Güney', 'Honaz', 'Kale', 'Merkezefendi', 'Pamukkale', 'Sarayköy', 'Serinhisar', 'Tavas'] },
  { plate: '21', city: 'Diyarbakır', districts: ['Bağlar', 'Bismil', 'Çermik', 'Çınar', 'Çüngüş', 'Dicle', 'Eğil', 'Ergani', 'Hani', 'Hazro', 'Kayapınar', 'Kocaköy', 'Kulp', 'Lice', 'Silvan', 'Sur', 'Yenişehir'] },
  { plate: '22', city: 'Edirne', districts: ['Enez', 'Havsa', 'İpsala', 'Keşan', 'Lalapaşa', 'Meriç', 'Merkez', 'Süloğlu', 'Uzunköprü'] },
  { plate: '23', city: 'Elazığ', districts: ['Ağın', 'Alacakaya', 'Arıcak', 'Baskil', 'Karakoçan', 'Keban', 'Kovancılar', 'Maden', 'Merkez', 'Palu', 'Sivrice'] },
  { plate: '24', city: 'Erzincan', districts: ['Çayırlı', 'İliç', 'Kemah', 'Kemaliye', 'Merkez', 'Otlukbeli', 'Refahiye', 'Tercan', 'Üzümlü'] },
  { plate: '25', city: 'Erzurum', districts: ['Aşkale', 'Aziziye', 'Çat', 'Hınıs', 'Horasan', 'İspir', 'Karaçoban', 'Karayazı', 'Köprüköy', 'Narman', 'Oltu', 'Olur', 'Palandöken', 'Pasinler', 'Pazaryolu', 'Şenkaya', 'Tekman', 'Tortum', 'Uzundere', 'Yakutiye'] },
  { plate: '26', city: 'Eskişehir', districts: ['Alpu', 'Beylikova', 'Çifteler', 'Günyüzü', 'Han', 'İnönü', 'Mahmudiye', 'Mihalgazi', 'Mihalıççık', 'Odunpazarı', 'Sarıcakaya', 'Seyitgazi', 'Sivrihisar', 'Tepebaşı'] },
  { plate: '27', city: 'Gaziantep', districts: ['Araban', 'İslahiye', 'Karkamış', 'Nizip', 'Nurdağı', 'Oğuzeli', 'Şahinbey', 'Şehitkamil', 'Yavuzeli'] },
  { plate: '28', city: 'Giresun', districts: ['Alucra', 'Bulancak', 'Çamoluk', 'Çanakçı', 'Dereli', 'Doğankent', 'Espiye', 'Eynesil', 'Görele', 'Güce', 'Keşap', 'Merkez', 'Piraziz', 'Şebinkarahisar', 'Tirebolu', 'Yağlıdere'] },
  { plate: '29', city: 'Gümüşhane', districts: ['Kelkit', 'Köse', 'Kürtün', 'Merkez', 'Şiran', 'Torul'] },
  { plate: '30', city: 'Hakkari', districts: ['Çukurca', 'Derecik', 'Merkez', 'Şemdinli', 'Yüksekova'] },
  { plate: '31', city: 'Hatay', districts: ['Altınözü', 'Antakya', 'Arsuz', 'Belen', 'Defne', 'Dörtyol', 'Erzin', 'Hassa', 'İskenderun', 'Kırıkhan', 'Kumlu', 'Payas', 'Reyhanlı', 'Samandağ', 'Yayladağı'] },
  { plate: '32', city: 'Isparta', districts: ['Aksu', 'Atabey', 'Eğirdir', 'Gelendost', 'Gönen', 'Keçiborlu', 'Merkez', 'Senirkent', 'Sütçüler', 'Şarkikaraağaç', 'Uluborlu', 'Yalvaç', 'Yenişarbademli'] },
  { plate: '33', city: 'Mersin', districts: ['Akdeniz', 'Anamur', 'Aydıncık', 'Bozyazı', 'Çamlıyayla', 'Erdemli', 'Gülnar', 'Mezitli', 'Mut', 'Silifke', 'Tarsus', 'Toroslar', 'Yenişehir'] },
  { plate: '34', city: 'İstanbul', districts: ['Adalar', 'Arnavutköy', 'Ataşehir', 'Avcılar', 'Bağcılar', 'Bahçelievler', 'Bakırköy', 'Başakşehir', 'Bayrampaşa', 'Beşiktaş', 'Beykoz', 'Beylikdüzü', 'Beyoğlu', 'Büyükçekmece', 'Çatalca', 'Çekmeköy', 'Esenler', 'Esenyurt', 'Eyüpsultan', 'Fatih', 'Gaziosmanpaşa', 'Güngören', 'Kadıköy', 'Kağıthane', 'Kartal', 'Küçükçekmece', 'Maltepe', 'Pendik', 'Sancaktepe', 'Sarıyer', 'Silivri', 'Sultanbeyli', 'Sultangazi', 'Şile', 'Şişli', 'Tuzla', 'Ümraniye', 'Üsküdar', 'Zeytinburnu'] },
  { plate: '35', city: 'İzmir', districts: ['Aliağa', 'Balçova', 'Bayındır', 'Bayraklı', 'Bergama', 'Beydağ', 'Bornova', 'Buca', 'Çeşme', 'Çiğli', 'Dikili', 'Foça', 'Gaziemir', 'Güzelbahçe', 'Karabağlar', 'Karaburun', 'Karşıyaka', 'Kemalpaşa', 'Kınık', 'Kiraz', 'Konak', 'Menderes', 'Menemen', 'Narlıdere', 'Ödemiş', 'Seferihisar', 'Selçuk', 'Tire', 'Torbalı', 'Urla'] },
  { plate: '36', city: 'Kars', districts: ['Akyaka', 'Arpaçay', 'Digor', 'Kağızman', 'Merkez', 'Sarıkamış', 'Selim', 'Susuz'] },
  { plate: '37', city: 'Kastamonu', districts: ['Abana', 'Ağlı', 'Araç', 'Azdavay', 'Bozkurt', 'Cide', 'Çatalzeytin', 'Daday', 'Devrekani', 'Doğanyurt', 'Hanönü', 'İhsangazi', 'İnebolu', 'Küre', 'Merkez', 'Pınarbaşı', 'Seydiler', 'Şenpazar', 'Taşköprü', 'Tosya'] },
  { plate: '38', city: 'Kayseri', districts: ['Akkışla', 'Bünyan', 'Develi', 'Felahiye', 'Hacılar', 'İncesu', 'Kocasinan', 'Melikgazi', 'Özvatan', 'Pınarbaşı', 'Sarıoğlan', 'Sarız', 'Talas', 'Tomarza', 'Yahyalı', 'Yeşilhisar'] },
  { plate: '39', city: 'Kırklareli', districts: ['Babaeski', 'Demirköy', 'Kofçaz', 'Lüleburgaz', 'Merkez', 'Pehlivanköy', 'Pınarhisar', 'Vize'] },
  { plate: '40', city: 'Kırşehir', districts: ['Akçakent', 'Akpınar', 'Boztepe', 'Çiçekdağı', 'Kaman', 'Merkez', 'Mucur'] },
  { plate: '41', city: 'Kocaeli', districts: ['Başiskele', 'Çayırova', 'Darıca', 'Derince', 'Dilovası', 'Gebze', 'Gölcük', 'İzmit', 'Kandıra', 'Karamürsel', 'Kartepe', 'Körfez'] },
  { plate: '42', city: 'Konya', districts: ['Ahırlı', 'Akören', 'Akşehir', 'Altınekin', 'Beyşehir', 'Bozkır', 'Cihanbeyli', 'Çeltik', 'Çumra', 'Derbent', 'Derebucak', 'Doğanhisar', 'Emirgazi', 'Ereğli', 'Güneysınır', 'Hadim', 'Halkapınar', 'Hüyük', 'Ilgın', 'Kadınhanı', 'Karapınar', 'Karatay', 'Kulu', 'Meram', 'Sarayönü', 'Selçuklu', 'Seydişehir', 'Taşkent', 'Tuzlukçu', 'Yalıhüyük', 'Yunak'] },
  { plate: '43', city: 'Kütahya', districts: ['Altıntaş', 'Aslanapa', 'Çavdarhisar', 'Domaniç', 'Dumlupınar', 'Emet', 'Gediz', 'Hisarcık', 'Merkez', 'Pazarlar', 'Simav', 'Şaphane', 'Tavşanlı'] },
  { plate: '44', city: 'Malatya', districts: ['Akçadağ', 'Arapgir', 'Arguvan', 'Battalgazi', 'Darende', 'Doğanşehir', 'Doğanyol', 'Hekimhan', 'Kale', 'Kuluncak', 'Pütürge', 'Yazıhan', 'Yeşilyurt'] },
  { plate: '45', city: 'Manisa', districts: ['Ahmetli', 'Akhisar', 'Alaşehir', 'Demirci', 'Gölmarmara', 'Gördes', 'Kırkağaç', 'Köprübaşı', 'Kula', 'Salihli', 'Sarıgöl', 'Saruhanlı', 'Selendi', 'Soma', 'Şehzadeler', 'Turgutlu', 'Yunusemre'] },
  { plate: '46', city: 'Kahramanmaraş', districts: ['Afşin', 'Andırın', 'Çağlayancerit', 'Dulkadiroğlu', 'Ekinözü', 'Elbistan', 'Göksun', 'Nurhak', 'Onikişubat', 'Pazarcık', 'Türkoğlu'] },
  { plate: '47', city: 'Mardin', districts: ['Artuklu', 'Dargeçit', 'Derik', 'Kızıltepe', 'Mazıdağı', 'Midyat', 'Nusaybin', 'Ömerli', 'Savur', 'Yeşilli'] },
  { plate: '48', city: 'Muğla', districts: ['Bodrum', 'Dalaman', 'Datça', 'Fethiye', 'Kavaklıdere', 'Köyceğiz', 'Marmaris', 'Menteşe', 'Milas', 'Ortaca', 'Seydikemer', 'Ula', 'Yatağan'] },
  { plate: '49', city: 'Muş', districts: ['Bulanık', 'Hasköy', 'Korkut', 'Malazgirt', 'Merkez', 'Varto'] },
  { plate: '50', city: 'Nevşehir', districts: ['Acıgöl', 'Avanos', 'Derinkuyu', 'Gülşehir', 'Hacıbektaş', 'Kozaklı', 'Merkez', 'Ürgüp', 'Göreme'] },
  { plate: '51', city: 'Niğde', districts: ['Altunhisar', 'Bor', 'Çamardı', 'Çiftlik', 'Merkez', 'Ulukışla'] },
  { plate: '52', city: 'Ordu', districts: ['Akkuş', 'Altınordu', 'Aybastı', 'Çamaş', 'Çatalpınar', 'Çaybaşı', 'Fatsa', 'Gölköy', 'Gülyalı', 'Gürgentepe', 'İkizce', 'Kabadüz', 'Kabataş', 'Korgan', 'Kumru', 'Mesudiye', 'Perşembe', 'Ulubey', 'Ünye'] },
  { plate: '53', city: 'Rize', districts: ['Ardeşen', 'Çamlıhemşin', 'Çayeli', 'Derepazarı', 'Fındıklı', 'Güneysu', 'Hemşin', 'İkizdere', 'İyidere', 'Kalkandere', 'Merkez', 'Pazar'] },
  { plate: '54', city: 'Sakarya', districts: ['Adapazarı', 'Akyazı', 'Arifiye', 'Erenler', 'Ferizli', 'Geyve', 'Hendek', 'Karapürçek', 'Karasu', 'Kaynarca', 'Kocaali', 'Pamukova', 'Sapanca', 'Serdivan', 'Söğütlü', 'Taraklı'] },
  { plate: '55', city: 'Samsun', districts: ['19 Mayıs', 'Alaçam', 'Asarcık', 'Atakum', 'Ayvacık', 'Bafra', 'Canik', 'Çarşamba', 'Havza', 'İlkadım', 'Kavak', 'Ladik', 'Salıpazarı', 'Tekkeköy', 'Terme', 'Vezirköprü', 'Yakakent'] },
  { plate: '56', city: 'Siirt', districts: ['Baykan', 'Eruh', 'Kurtalan', 'Merkez', 'Pervari', 'Şirvan', 'Tillo'] },
  { plate: '57', city: 'Sinop', districts: ['Ayancık', 'Boyabat', 'Dikmen', 'Durağan', 'Erfelek', 'Gerze', 'Merkez', 'Saraydüzü', 'Türkeli'] },
  { plate: '58', city: 'Sivas', districts: ['Akıncılar', 'Altınyayla', 'Divriği', 'Doğanşar', 'Gemerek', 'Gölova', 'Gürün', 'Hafik', 'İmranlı', 'Kangal', 'Koyulhisar', 'Merkez', 'Suşehri', 'Şarkışla', 'Ulaş', 'Yıldızeli', 'Zara'] },
  { plate: '59', city: 'Tekirdağ', districts: ['Çerkezköy', 'Çorlu', 'Ergene', 'Hayrabolu', 'Kapaklı', 'Malkara', 'Marmaraereğlisi', 'Muratlı', 'Saray', 'Süleymanpaşa', 'Şarköy'] },
  { plate: '60', city: 'Tokat', districts: ['Almus', 'Artova', 'Başçiftlik', 'Erbaa', 'Merkez', 'Niksar', 'Pazar', 'Reşadiye', 'Sulusaray', 'Turhal', 'Yeşilyurt', 'Zile'] },
  { plate: '61', city: 'Trabzon', districts: ['Akçaabat', 'Araklı', 'Arsin', 'Beşikdüzü', 'Çarşıbaşı', 'Çaykara', 'Dernekpazarı', 'Düzköy', 'Hayrat', 'Köprübaşı', 'Maçka', 'Of', 'Ortahisar', 'Sürmene', 'Şalpazarı', 'Tonya', 'Vakfıkebir', 'Yomra'] },
  { plate: '62', city: 'Tunceli', districts: ['Çemişgezek', 'Hozat', 'Mazgirt', 'Merkez', 'Nazımiye', 'Ovacık', 'Pertek', 'Pülümür'] },
  { plate: '63', city: 'Şanlıurfa', districts: ['Akçakale', 'Birecik', 'Bozova', 'Ceylanpınar', 'Eyyübiye', 'Halfeti', 'Haliliye', 'Harran', 'Hilvan', 'Karaköprü', 'Siverek', 'Suruç', 'Viranşehir'] },
  { plate: '64', city: 'Uşak', districts: ['Banaz', 'Eşme', 'Karahallı', 'Merkez', 'Sivaslı', 'Ulubey'] },
  { plate: '65', city: 'Van', districts: ['Bahçesaray', 'Başkale', 'Çaldıran', 'Çatak', 'Edremit', 'Erciş', 'Gevaş', 'Gürpınar', 'İpekyolu', 'Muradiye', 'Özalp', 'Saray', 'Tuşba'] },
  { plate: '66', city: 'Yozgat', districts: ['Akdağmadeni', 'Aydıncık', 'Boğazlıyan', 'Çandır', 'Çayıralan', 'Çekerek', 'Kadışehri', 'Merkez', 'Saraykent', 'Sarıkaya', 'Sorgun', 'Şefaatli', 'Yenifakılı', 'Yerköy'] },
  { plate: '67', city: 'Zonguldak', districts: ['Alaplı', 'Çaycuma', 'Devrek', 'Ereğli', 'Gökçebey', 'Kilimli', 'Kozlu', 'Merkez'] },
  { plate: '68', city: 'Aksaray', districts: ['Ağaçören', 'Eskil', 'Gülağaç', 'Güzelyurt', 'Merkez', 'Ortaköy', 'Sarıyahşi', 'Sultanhanı'] },
  { plate: '69', city: 'Bayburt', districts: ['Aydıntepe', 'Demirözü', 'Merkez'] },
  { plate: '70', city: 'Karaman', districts: ['Ayrancı', 'Başyayla', 'Ermenek', 'Kazımkarabekir', 'Merkez', 'Sarıveliler'] },
  { plate: '71', city: 'Kırıkkale', districts: ['Bahşılı', 'Balışeyh', 'Çelebi', 'Delice', 'Karakeçili', 'Keskin', 'Merkez', 'Sulakyurt', 'Yahşihan'] },
  { plate: '72', city: 'Batman', districts: ['Beşiri', 'Gercüş', 'Hasankeyf', 'Kozluk', 'Merkez', 'Sason'] },
  { plate: '73', city: 'Şırnak', districts: ['Beytüşşebap', 'Cizre', 'Güçlükonak', 'İdil', 'Merkez', 'Silopi', 'Uludere'] },
  { plate: '74', city: 'Bartın', districts: ['Amasra', 'Kurucaşile', 'Merkez', 'Ulus'] },
  { plate: '75', city: 'Ardahan', districts: ['Çıldır', 'Damal', 'Göle', 'Hanak', 'Merkez', 'Posof'] },
  { plate: '76', city: 'Iğdır', districts: ['Aralık', 'Karakoyunlu', 'Merkez', 'Tuzluca'] },
  { plate: '77', city: 'Yalova', districts: ['Altınova', 'Armutlu', 'Çınarcık', 'Çiftlikköy', 'Merkez', 'Termal'] },
  { plate: '78', city: 'Karabük', districts: ['Eflani', 'Eskipazar', 'Merkez', 'Ovacık', 'Safranbolu', 'Yenice'] },
  { plate: '79', city: 'Kilîs', city: 'Kilis', districts: ['Elbeyli', 'Merkez', 'Musabeyli', 'Polateli'] },
  { plate: '80', city: 'Osmaniye', districts: ['Bahçe', 'Düziçi', 'Hasanbeyli', 'Kadirli', 'Merkez', 'Sumbas', 'Toprakkale'] },
  { plate: '81', city: 'Düzce', districts: ['Akçakoca', 'Cumayeri', 'Çilimli', 'Gölyaka', 'Gümüşova', 'Kaynaşlı', 'Merkez', 'Yığılca'] }
];

// DÜNYA GENELİ POPÜLER KÜRESEL ÜLKE, ŞEHİR VE BÖLGELER LİSTESİ
const GLOBAL_WORLD_DESTINATIONS = [
  { country: 'Fransa', city: 'Paris', districts: ['Le Marais', 'Montmartre', 'Champs-Élysées', 'Latin Quarter', 'Saint-Germain', 'Louvre', 'Trocadéro'] },
  { country: 'Fransa', city: 'Nice', districts: ['Promenade des Anglais', 'Vieux Nice (Eski Şehir)', 'Cimiez', 'Port Lympia'] },
  { country: 'Fransa', city: 'Cannes', districts: ['La Croisette', 'Le Suquet', 'Californie'] },
  { country: 'İtalya', city: 'Roma', districts: ['Kolezyum (Colosseo)', 'Trastevere', 'Vatikan & Prati', 'Monti', 'Piazza Navona', 'İspanyol Merdivenleri'] },
  { country: 'İtalya', city: 'Venedik', districts: ['San Marco', 'Cannaregio', 'Dorsoduro', 'San Polo', 'Murano'] },
  { country: 'İtalya', city: 'Floransa', districts: ['Duomo', 'Santa Maria Novella', 'Oltrarno', 'Santa Croce'] },
  { country: 'İtalya', city: 'Milano', districts: ['Duomo', 'Navigli', 'Brera', 'Porta Nuova'] },
  { country: 'İtalya', city: 'Amalfi', districts: ['Positano', 'Ravello', 'Praiano', 'Amalfi Merkez'] },
  { country: 'İspanya', city: 'Barselona', districts: ['Eixample', 'Gotik Mahalle', 'Gràcia', 'El Born', 'Barceloneta'] },
  { country: 'İspanya', city: 'Madrid', districts: ['Centro / Sol', 'Malasaña', 'Chueca', 'Salamanca', 'Retiro'] },
  { country: 'İspanya', city: 'İbiza', districts: ['Playa d\'en Bossa', 'Ibiza Town', 'San Antonio', 'Santa Eulalia'] },
  { country: 'İspanya', city: 'Mayorka', districts: ['Palma Merkez', 'Alcúdia', 'Sóller', 'Calvià'] },
  { country: 'Yunanistan', city: 'Santorini', districts: ['Oia', 'Fira', 'Imerovigli', 'Kamari', 'Perissa'] },
  { country: 'Yunanistan', city: 'Atina', districts: ['Plaka', 'Monastiraki', 'Koukaki', 'Syntagma', 'Kolonaki'] },
  { country: 'Yunanistan', city: 'Mikonos', districts: ['Chora (Mykonos Town)', 'Ornos', 'Platis Gialos', 'Psarou'] },
  { country: 'Yunanistan', city: 'Girit', districts: ['Hanya', 'Resmo', 'Kandiye'] },
  { country: 'Yunanistan', city: 'Rodos', districts: ['Eski Şehir (Old Town)', 'Lindos', 'Faliraki'] },
  { country: 'Birleşik Arap Emirlikleri', city: 'Dubai', districts: ['Downtown & Burj Khalifa', 'Palm Jumeirah', 'Dubai Marina', 'JBR Walk', 'Business Bay'] },
  { country: 'Birleşik Arap Emirlikleri', city: 'Abu Dabi', districts: ['Corniche', 'Yas Adası', 'Saadiyat Adası'] },
  { country: 'ABD', city: 'New York', districts: ['Manhattan / Central Park', 'SoHo & TriBeCa', 'Brooklyn / Williamsburg', 'Times Square'] },
  { country: 'ABD', city: 'Miami', districts: ['South Beach', 'Brickell / Downtown', 'Wynwood', 'Coconut Grove'] },
  { country: 'ABD', city: 'Los Angeles', districts: ['Beverly Hills', 'Santa Monica', 'Hollywood', 'Venice Beach'] },
  { country: 'ABD', city: 'San Francisco', districts: ['Fisherman\'s Wharf', 'Mission District', 'Union Square'] },
  { country: 'İngiltere', city: 'Londra', districts: ['Westminster & Big Ben', 'Kensington & Chelsea', 'Soho & Covent Garden', 'Camden Town', 'Notting Hill'] },
  { country: 'İngiltere', city: 'Edinburgh', districts: ['Old Town (Kraliyet Yolu)', 'New Town', 'Leith'] },
  { country: 'Almanya', city: 'Berlin', districts: ['Mitte', 'Kreuzberg', 'Prenzlauer Berg', 'Charlottenburg'] },
  { country: 'Almanya', city: 'Münih', districts: ['Altstadt-Lehel', 'Schwabing', 'Maxvorstadt'] },
  { country: 'İsviçre', city: 'Zürih', districts: ['Altstadt', 'Enge / Göl Kıyısı', 'Zürich West'] },
  { country: 'İsviçre', city: 'Cenevre', districts: ['Eski Şehir', 'Eaux-Vives / Göl Kıyısı'] },
  { country: 'İsviçre', city: 'Interlaken', districts: ['Unterseen', 'Bönigen', 'Grindelwald Dağ Bölgesi'] },
  { country: 'Japonya', city: 'Tokyo', districts: ['Shinjuku', 'Shibuya', 'Ginza', 'Asakusa', 'Roppongi'] },
  { country: 'Japonya', city: 'Kyoto', districts: ['Gion', 'Arashiyama', 'Higashiyama'] },
  { country: 'Japonya', city: 'Osaka', districts: ['Dotonbori', 'Namba', 'Umeda'] },
  { country: 'Hollanda', city: 'Amsterdam', districts: ['Centrum / Kanallar', 'Jordaan', 'De Pijp', 'Museumplein'] },
  { country: 'Portekiz', city: 'Lizbon', districts: ['Alfama', 'Baixa & Chiado', 'Bairro Alto', 'Belém'] },
  { country: 'Portekiz', city: 'Porto', districts: ['Ribeira', 'Baixa / Aliados', 'Cedofeita'] },
  { country: 'Avusturya', city: 'Viyana', districts: ['Innere Stadt', 'Leopoldstadt', 'Neubau'] },
  { country: 'Tayland', city: 'Bangkok', districts: ['Sukhumvit', 'Siam', 'Riverside'] },
  { country: 'Tayland', city: 'Phuket', districts: ['Patong Beach', 'Kata & Karon', 'Bang Tao'] },
  { country: 'Endonezya', city: 'Bali', districts: ['Ubud', 'Seminyak', 'Canggu', 'Uluwatu'] }
];

// Türkçe karakter duyarlı küçük harfe çevirme yardımcısı
function trLower(str) {
  return String(str || '').trim().toLocaleLowerCase('tr-TR');
}

// Girilen şehir veya bölge adını Türkiye illeri ve küresel destinasyonlar arasında eşleştirir
function findProvinceObj(cityName) {
  const q = trLower(cityName);
  if (!q) return null;
  // 1. Önce Türkiye'nin 81 ilinde ara
  const trMatch = TURKEY_PROVINCES_DISTRICTS.find(p => trLower(p.city) === q) ||
                  TURKEY_PROVINCES_DISTRICTS.find(p => trLower(p.city).includes(q) || p.plate === q);
  if (trMatch) return { ...trMatch, country: 'Türkiye' };

  // 2. Küresel dünya şehirleri ve ülkelerinde ara
  const globalMatch = GLOBAL_WORLD_DESTINATIONS.find(g => trLower(g.city) === q) ||
                      GLOBAL_WORLD_DESTINATIONS.find(g => trLower(g.city).includes(q) || trLower(g.country).includes(q));
  if (globalMatch) {
    return {
      plate: '',
      city: globalMatch.city,
      country: globalMatch.country,
      districts: globalMatch.districts
    };
  }
  return null;
}
