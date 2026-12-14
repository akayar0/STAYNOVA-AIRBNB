// backend/layers/02-business-logic-services/03-searchService.js — KATMAN 2: Arama & Filtreleme İş Mantığı (2. Kişi - AU | AIR-48)
const { searchRepository } = require('../01-data-access-repositories/03-searchRepository');
const { enrichListing, getDatesBetween } = require('../../services/pricingAndAvailabilityService');

function trLower(str) {
  return String(str || '').toLocaleLowerCase('tr-TR');
}

const searchService = {
  searchAndFilterListings(searchParams) {
    let listings = searchRepository
      .getAllRawListings()
      .map(enrichListing)
      .filter(l => l && l.status === 'active');

    const location = trLower((searchParams.get('location') || '').trim());
    const propertyType = (searchParams.get('propertyType') || '').trim();
    const checkIn = searchParams.get('checkIn') || '';
    const checkOut = searchParams.get('checkOut') || '';
    const adults = Number(searchParams.get('adults') || 0);
    const children = Number(searchParams.get('children') || 0);
    const maxPrice = Number(searchParams.get('maxPrice') || 0);
    const amenitiesRaw = (searchParams.get('amenities') || '').trim();
    const sortBy = (searchParams.get('sortBy') || 'recommended').trim();

    if (location) {
      listings = listings.filter(l =>
        trLower(l.city).includes(location) ||
        trLower(l.district).includes(location) ||
        trLower(l.neighborhood).includes(location) ||
        trLower(l.title).includes(location)
      );
    }

    if (propertyType && propertyType !== 'all') {
      listings = listings.filter(l => l.propertyType === propertyType);
    }

    if (adults > 0 || children > 0) {
      listings = listings.filter(l => l.maxAdults >= adults && l.maxGuests >= (adults + children));
    }

    if (maxPrice > 0) {
      listings = listings.filter(l => (l.effectivePrice || l.basePrice) <= maxPrice);
    }

    if (amenitiesRaw) {
      const reqAmenities = amenitiesRaw.split(',').map(s => s.trim()).filter(Boolean);
      if (reqAmenities.length > 0) {
        listings = listings.filter(l => reqAmenities.every(a => (l.amenities || []).includes(a)));
      }
    }

    if (checkIn && checkOut) {
      const reqDates = getDatesBetween(checkIn, checkOut);
      if (reqDates.length > 0) {
        listings = listings.filter(l => reqDates.every(d => !(l.unavailableDates || []).includes(d)));
      }
    }

    if (sortBy === 'price_asc') {
      listings.sort((a, b) => (a.effectivePrice || a.basePrice) - (b.effectivePrice || b.basePrice));
    } else if (sortBy === 'price_desc') {
      listings.sort((a, b) => (b.effectivePrice || b.basePrice) - (a.effectivePrice || a.basePrice));
    } else if (sortBy === 'rating_desc') {
      listings.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    }

    return { status: 200, data: { listings, total: listings.length } };
  }
};

module.exports = { searchService };
