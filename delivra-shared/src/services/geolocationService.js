const createGeolocationService = (api) => ({
  async geocodeAddress(address) {
    return await api.post('/geocode', { address });
  },
  async reverseGeocode(lat, lng) {
    return await api.post('/reverse-geocode', { lat, lng });
  },
  async calculateDistance(origin, destination) {
    return await api.post('/geocode/distance', { origin, destination });
  },
  async estimateTime(origin, destination) {
    return await api.post('/geocode/estimate-time', { origin, destination });
  },
});

module.exports = { createGeolocationService };