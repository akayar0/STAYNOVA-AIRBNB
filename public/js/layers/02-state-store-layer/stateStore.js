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
    bookingDraft: {
      checkIn: '2026-11-16',
      checkOut: '2026-11-19',
      adults: 2,
      children: 0,
      guestNote: '',
      calcResult: null
    },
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

