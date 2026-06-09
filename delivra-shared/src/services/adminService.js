const createAdminService = (api) => ({
  async getDashboard() {
    return await api.get('/admin/dashboard');
  },
  async getUsers(params) {
    return await api.get('/admin/users', { params });
  },
  async blockUser(id) {
    return await api.post(`/admin/users/${id}/block`);
  },
  async unblockUser(id) {
    return await api.post(`/admin/users/${id}/unblock`);
  },
  async deleteUser(id) {
    return await api.delete(`/admin/users/${id}`);
  },
  async getOrders(params) {
    return await api.get('/admin/orders', { params });
  },
  async updateOrderStatus(id, status) {
    return await api.put(`/admin/orders/${id}/status`, { status });
  },
  async getTransactions() {
    return await api.get('/admin/transactions');
  },
  async getSystemStats() {
    return await api.get('/admin/system-stats');
  },
  async assignDriver(deliveryId, driverId) {
    return await api.patch(`/deliveries/${deliveryId}/assign`, { driverId });
  },
});

module.exports = { createAdminService };