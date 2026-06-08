const createNotificationService = (api) => ({
  async getNotifications() {
    return await api.get('/notifications');
  },
  async markAsRead(id) {
    return await api.patch(`/notifications/${id}/read`);
  },
  async markAllAsRead() {
    return await api.put('/notifications/read-all');
  },
  async deleteNotification(id) {
    return await api.delete(`/notifications/${id}`);
  },
  async getUnreadCount() {
    return await api.get('/notifications/unread-count');
  },
});

module.exports = { createNotificationService };