const createDeliveryService = (api) => ({
  async getClientDeliveries() {
    return await api.get('/client/deliveries');
  },
  async getDeliveryById(id) {
    return await api.get(`/deliveries/${id}`);
  },
  async createDelivery(data) {
    return await api.post('/deliveries', data);
  },
  async cancelDelivery(id) {
    return await api.patch(`/deliveries/${id}/cancel`);
  },
  async updateDelivery(id, data) {
    return await api.put(`/deliveries/${id}`, data);
  },
  async getAvailableDrivers(params) {
    return await api.get('/drivers/available', { params });
  },
  async getDriverById(id) {
    return await api.get(`/drivers/${id}`);
  },
  async getDeliveryHistory() {
    return await api.get('/deliveries/history');
  },
});

module.exports = { createDeliveryService };