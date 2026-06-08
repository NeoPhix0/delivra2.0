/**
 * MOCK API SERVICES - Placeholder pour nouvelle intégration backend
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API
 */

// TODO: Intégrer nouvelle configuration API avec nouvelle architecture backend
console.warn('[TODO] delivra-web/src/services/api.js - À reconnecter avec nouvelle API backend');

// REMOVED: Old authService - Use unifiedAuthService from services/unifiedAuthService.js instead
// The old authService mock has been removed to avoid conflicts with the unified authentication system.

export const deliveryService = {
  getMyDeliveries: async () => [],
  getDeliveryById: async () => null,
  createDelivery: async () => ({ id: 'mock-id' }),
  uploadDeliveryImage: async () => ({ url: 'mock-url' }),
  updateDelivery: async () => ({ id: 'mock-id' }),
  cancelDelivery: async () => ({ message: 'Mock' }),
  assignDriver: async () => ({ message: 'Mock' }),
  getAvailableDrivers: async () => [],
  getDriverProfile: async () => null,
  getDeliveryHistory: async () => [],
};

export const driverService = {
  getProfile: async () => null,
  updateProfile: async () => ({ message: 'Mock' }),
  updateOnlineStatus: async () => ({ message: 'Mock' }),
  updateLocation: async () => ({ message: 'Mock' }),
  getAvailableDeliveries: async () => [],
  acceptDelivery: async () => ({ message: 'Mock' }),
  rejectDelivery: async () => ({ message: 'Mock' }),
  getMyDeliveries: async () => [],
  updateDeliveryStatus: async () => ({ message: 'Mock' }),
  getEarnings: async () => [],
  getEarningsStats: async () => ({ total: 0, count: 0 }),
};

export const categoryService = {
  getAllCategories: async () => [],
  getCategoryById: async () => null,
  getPopularCategories: async () => [],
  createCategory: async () => ({ id: 'mock-id' }),
  updateCategory: async () => ({ id: 'mock-id' }),
  deleteCategory: async () => ({ message: 'Mock' }),
};

export const notificationService = {
  getUserNotifications: async () => [],
  markNotificationAsRead: async () => ({ message: 'Mock' }),
  markAllNotificationsAsRead: async () => ({ message: 'Mock' }),
  deleteNotification: async () => ({ message: 'Mock' }),
  getUnreadCount: async () => 0,
};

export const userService = {
  getProfile: async () => null,
  updateProfile: async () => ({ message: 'Mock' }),
  uploadProfilePicture: async () => ({ url: 'mock-url' }),
  changePassword: async () => ({ message: 'Mock' }),
  deleteAccount: async () => ({ message: 'Mock' }),
};

export const statsService = {
  getUserStats: async () => ({}),
  getDriverStats: async () => ({}),
  getAdminStats: async () => ({}),
};

export const serviceZoneService = {
  getAllServiceZones: async () => [],
  getServiceZoneById: async () => null,
  checkPointInZone: async () => ({ inZone: false }),
};

export const blogService = {
  getAllPosts: async () => [],
  createPost: async () => ({ id: 'mock-id' }),
  updatePost: async () => ({ id: 'mock-id' }),
  deletePost: async () => ({ message: 'Mock' }),
};

export const geolocationService = {
  geocodeAddress: async () => ({ lat: 0, lng: 0 }),
  reverseGeocode: async () => ({ address: 'Mock' }),
  calculateDistance: async () => ({ distance: 0, unit: 'km' }),
  estimateDeliveryTime: async () => ({ estimatedTime: 0, unit: 'min' }),
};

export const adminService = {
  getDashboard: async () => ({}),
  getUsers: async () => [],
  blockUser: async () => ({ message: 'Mock' }),
  unblockUser: async () => ({ message: 'Mock' }),
  deleteUser: async () => ({ message: 'Mock' }),
  getOrders: async () => [],
  updateOrderStatus: async () => ({ message: 'Mock' }),
  getTransactions: async () => [],
  getSystemStats: async () => ({}),
};

export const api = {
  get: async () => ({}),
  post: async () => ({}),
  put: async () => ({}),
  patch: async () => ({}),
  delete: async () => ({}),
};

export async function clearAuthStorage() {
  console.warn('[TODO] clearAuthStorage - À reconnecter avec nouvelle API backend');
}

export default api;
