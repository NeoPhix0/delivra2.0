const createBlogService = (api) => ({
  async getAllPosts() {
    return await api.get('/blog/posts');
  },
  async createPost(data) {
    return await api.post('/blog/posts', data);
  },
  async updatePost(id, data) {
    return await api.put(`/blog/posts/${id}`, data);
  },
  async deletePost(id) {
    return await api.delete(`/blog/posts/${id}`);
  },
});

module.exports = { createBlogService };