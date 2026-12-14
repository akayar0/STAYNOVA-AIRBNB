// KATMAN 2: İŞ MANTIĞI VE SERVİS KATMANI (Business Logic Layer - Service) -> 3. Arama ve Filtreleme
const { searchRepository } = require('../01-data-access-repositories/03-searchRepository');
const { getDatesBetween, enrichListing } = require('../../services/pricingAndAvailabilityService');

const searchService = {
  searchAndFilterListings(searchParams) {
    const includeAllStatuses = searchParams.get('includeAll') === 'true';
    const hostIdFilter = searchParams.get('hostId');

    const rows = searchRepository.getAllRawListings();
    let listings = rows.map(enrichListing);

    if (hostIdFilter) {
      listings = listings.filter(l => String(l.hostId) === String(hostIdFilter));
    } else if (!includeAllStatuses) {
      listings = listings.filter(l => l.status === 'active');
    }

    const location = (searchParams.get('location') || '').trim().toLocaleLowerCase('tr-TR');
    const checkIn = searchParams.get('checkIn') || '';
    const checkOut = searchParams.get('checkOut') || '';
    const adults = Number(searchParams.get('adults') || 0);
    const children = Number(searchParams.get('children') || 0);
    const minPrice = Number(searchParams.get('minPrice') || 0);
    const maxPrice = Number(searchParams.get('maxPrice') || 0);
    const propertyType = searchParams.get('propertyType') || '';
    const amenitiesParam = searchParams.get('amenities') || '';
    const sortBy = searchParams.get('sortBy') || 'featured';

    if (location) {
      listings = listings.filter(l =>
        String(l.city || '').toLocaleLowerCase('tr-TR').includes(location) ||
        String(l.district || '').toLocaleLowerCase('tr-TR').includes(location) ||
        String(l.neighborhood || '').toLocaleLowerCase('tr-TR').includes(location) ||
        String(l.title || '').toLocaleLowerCase('tr-TR').includes(location) ||
        String(l.address || '').toLocaleLowerCase('tr-TR').includes(location)
      );
    }

    if (propertyType && propertyType !== 'all') {
      listings = listings.filter(l => l.propertyType === propertyType);
    }

    if (adults > 0 || children > 0) {
      const totalReq = adults + children;
      listings = listings.filter(l => l.maxAdults >= adults && l.maxGuests >= totalReq);
    }

    if (minPrice > 0) {
      listings = listings.filter(l => l.basePrice >= minPrice);
    }
    if (maxPrice > 0) {
      listings = listings.filter(l => l.basePrice <= maxPrice);
    }

    if (amenitiesParam) {
      const reqAmenities = amenitiesParam.split(',').map(a => a.trim()).filter(Boolean);
      if (reqAmenities.length > 0) {
        listings = listings.filter(l => reqAmenities.every(reqA => l.amenities.includes(reqA)));
      }
    }

    if (checkIn && checkOut) {
      const reqDates = getDatesBetween(checkIn, checkOut);
      if (reqDates.length > 0) {
        listings = listings.filter(l =>
          reqDates.every(d => !l.unavailableDates.includes(d))
        );
      }
    }

    if (sortBy === 'price_asc') {
      listings.sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price_desc') {
      listings.sort((a, b) => b.basePrice - a.basePrice);
    } else if (sortBy === 'rating_desc') {
      listings.sort((a, b) => b.rating - a.rating);
    }

    return { status: 200, data: { listings } };
  }
};

module.exports = { searchService };

