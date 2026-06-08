const createAuthService = (api, storageAdapter) => ({
  async login(email, password) {
    const data = await api.post('/auth/login', { email, password });
    await storageAdapter.setToken(data.token);
    await storageAdapter.setUser(data.user);
    return data;
  },
  async register(userData) {
    const data = await api.post('/auth/register', userData);
    await storageAdapter.setToken(data.token);
    await storageAdapter.setUser(data.user);
    return data;
  },
  async logout() {
    await api.post('/auth/logout');
    await storageAdapter.clearAuth();
  },
  async getMe() {
    return await api.get('/auth/me');
  },
  async refreshToken() {
    return await api.post('/auth/refresh');
  },
  async forgotPassword(email) {
    return await api.post('/auth/forgot-password', { email });
  },
  async resetPassword(token, password) {
    return await api.post('/auth/reset-password', { token, password });
  },
  async verifyEmail(token) {
    return await api.post('/auth/verify-email', { token });
  },
});

module.exports = { createAuthService };