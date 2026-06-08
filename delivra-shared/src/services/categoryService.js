const createCategoryService = (api) => ({
  async getAllCategories() {
    return await api.get('/categories');
  },
  async getCategoryById(id) {
    return await api.get(`/categories/${id}`);
  },
  async getPopularCategories() {
    return await api.get('/categories/popular');
  },
  async createCategory(data) {
    return await api.post('/categories', data);
  },
  async updateCategory(id, data) {
    return await api.put(`/categories/${id}`, data);
  },
  async deleteCategory(id) {
    return await api.delete(`/categories/${id}`);
  },
});

module.exports = { createCategoryService };