// ÖN YÜZ KATMAN 2: MERKEZİ DURUM YÖNETİMİ KATMANI (State Store Layer)
var app = window.app = window.app || {
  state: {
    token: localStorage.getItem('staynova_jwt') || null,
    user: null,
    jwtInfo: null,
    currentView: 'explore',
    listings: [],
    allListingsCatalog: [],
    allListingsUnfiltered: [],
    selectedListing: null,
    favoriteIds: [],
    favorites: [],
    reservations: [],
    hostReservations: [],
    payments: { guestTransactions: [], hostTransactions: [], allTransactions: [] },
    threads: [],
    activeThreadKey: null,
    showArchivedThreads: false,
    adminData: null,
    adminTab: 'overview',
    filters: {
      location: '',
      checkIn: '',
      checkOut: '',
      adults: 2,
      children: 0,
      minPrice: 0,
      maxPrice: 15000,
      propertyType: 'all',
      amenities: [],
      sortBy: 'featured',
      showMap: false
    },
    bookingDraft: (() => {
      const now = new Date();
      const d1 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const d2 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 4);
      const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      return {
        checkIn: fmt(d1),
        checkOut: fmt(d2),
        adults: 2,
        children: 0,
        guestNote: '',
        calcResult: null
      };
    })(),
    wizardStep: 1,
    wizardData: null,
    authPortal: {
      activeRole: 'guest', // 'guest' | 'host'
      registerRole: 'guest'
    }
  }
};

if (typeof window !== 'undefined') {
  window.app = app;
}

