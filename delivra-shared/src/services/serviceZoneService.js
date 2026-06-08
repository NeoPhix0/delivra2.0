const createServiceZoneService = (api) => ({
  async getServiceZones() {
    return await api.get('/service-zones');
  },
  async getServiceZoneById(id) {
    return await api.get(`/service-zones/${id}`);
  },
  async checkPoint(lat, lng) {
    return await api.post('/service-zones/check-point', { lat, lng });
  },
});

module.exports = { createServiceZoneService };