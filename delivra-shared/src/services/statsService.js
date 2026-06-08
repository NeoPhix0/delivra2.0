const createStatsService = (api) => ({
  async getUserStats() {
    return await api.get('/stats/user');
  },
  async getDriverStats() {
    return await api.get('/stats/driver');
  },
  async getAdminStats() {
    return await api.get('/stats/admin');
  },
});

module.exports = { createStatsService };