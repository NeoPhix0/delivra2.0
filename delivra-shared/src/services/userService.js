const createUserService = (api) => ({
  async getProfile() {
    return await api.get('/users/profile');
  },
  async updateProfile(data) {
    return await api.put('/users/profile', data);
  },
  async uploadProfilePicture(formData) {
    return await api.post('/users/profile-picture', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  async changePassword(current_password, new_password) {
    return await api.put('/users/change-password', { current_password, new_password });
  },
  async deleteAccount() {
    return await api.delete('/users/account');
  },
});

module.exports = { createUserService };