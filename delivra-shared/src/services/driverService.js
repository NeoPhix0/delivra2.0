const createDriverService = (api) => ({
  async getAvailableDeliveries() {
    return await api.get('/driver/available-deliveries');
  },
  async acceptDelivery(id) {
    return await api.post(`/driver/deliveries/${id}/accept`);
  },
  async rejectDelivery(id) {
    return await api.post(`/driver/deliveries/${id}/reject`);
  },
  async getDeliveries(params) {
    return await api.get('/driver/deliveries', { params });
  },
  async updateDeliveryStatus(id, status) {
    return await api.patch(`/deliveries/${id}/status`, { status });
  },
  async getProfile() {
    return await api.get('/driver/profile');
  },
  async updateProfile(data) {
    return await api.put('/driver/profile', data);
  },
  async updateOnlineStatus(is_online) {
    return await api.put('/driver/online-status', { is_online });
  },
  async updateLocation(lat, lng) {
    return await api.put('/driver/location', { lat, lng });
  },
  async getEarnings(period) {
    return await api.get('/driver/earnings', { params: { period } });
  },
  async getEarningsStats() {
    return await api.get('/driver/earnings/stats');
  },
});

module.exports = { createDriverService };