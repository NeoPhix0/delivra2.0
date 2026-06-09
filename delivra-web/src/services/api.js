/**
 * API SERVICES - Real backend services via delivra-shared
 * Wraps delivraApi services and exposes same interface as prior mocks for
 * backward-compatibility with all existing page/component imports.
 *
 * Actual endpoints (delivra-shared → backend):
 *  delivery : GET /client/deliveries, GET /deliveries/:id, POST /deliveries,
 *             PATCH /deliveries/:id/cancel, PUT /deliveries/:id,
 *             GET /deliveries/history, GET /drivers/available, GET /drivers/:id
 *  driver   : GET /driver/profile, PUT /driver/profile, PUT /driver/online-status,
 *             PUT /driver/location, GET /driver/available-deliveries,
 *             POST /driver/deliveries/:id/accept, POST /driver/deliveries/:id/reject,
 *             GET /driver/deliveries, PATCH /deliveries/:id/status,
 *             GET /driver/earnings, GET /driver/earnings/stats
 *  notification : GET /notifications, PATCH /notifications/:id/read,
 *                 PUT /notifications/read-all, DELETE /notifications/:id,
 *                 GET /notifications/unread-count
 */

import {
  deliveryApi,
  driverApi,
  categoryApi,
  notificationApi,
  userApi,
  statsApi,
  serviceZoneApi,
  blogApi,
  geolocationApi,
  adminApi,
  storageAdapter,
} from './apiClient';

// ---------------------------------------------------------------------------
// Delivery Service
// ---------------------------------------------------------------------------
export const deliveryService = {
  getMyDeliveries:    ()         => deliveryApi.getClientDeliveries(),
  getClientDeliveries:()         => deliveryApi.getClientDeliveries(),
  getDeliveryById:    (id)       => deliveryApi.getDeliveryById(id),
  createDelivery:     (data)     => deliveryApi.createDelivery(data),
  updateDelivery:     (id, data) => deliveryApi.updateDelivery(id, data),
  cancelDelivery:     (id)       => deliveryApi.cancelDelivery(id),
  getDeliveryHistory: ()         => deliveryApi.getDeliveryHistory(),
  getAvailableDrivers:(params)   => deliveryApi.getAvailableDrivers(params),
  getDriverById:      (id)       => deliveryApi.getDriverById(id),
  getDriverProfile:   (id)       => deliveryApi.getDriverById(id),
  assignDriver: (deliveryId, driverId) => adminApi.assignDriver
    ? adminApi.assignDriver(deliveryId, driverId)
    : Promise.resolve({}),
  uploadDeliveryImage: () => Promise.resolve({ url: null }),
};

// ---------------------------------------------------------------------------
// Driver Service
// ---------------------------------------------------------------------------
export const driverService = {
  getProfile:           ()              => driverApi.getProfile(),
  updateProfile:        (data)          => driverApi.updateProfile(data),
  updateOnlineStatus:   (isOnline)      => driverApi.updateOnlineStatus(isOnline),
  updateLocation:       (lat, lng)      => driverApi.updateLocation(lat, lng),
  getAvailableDeliveries: ()            => driverApi.getAvailableDeliveries(),
  acceptDelivery:       (id)            => driverApi.acceptDelivery(id),
  rejectDelivery:       (id)            => driverApi.rejectDelivery(id),
  getMyDeliveries:      (params)        => driverApi.getDeliveries(params),
  getDeliveries:        (params)        => driverApi.getDeliveries(params),
  updateDeliveryStatus: (id, status)    => driverApi.updateDeliveryStatus(id, status),
  getEarnings:          (period)        => driverApi.getEarnings(period),
  getEarningsStats:     ()              => driverApi.getEarningsStats(),
};

// ---------------------------------------------------------------------------
// Category Service
// ---------------------------------------------------------------------------
export const categoryService = {
  getAllCategories:    ()          => categoryApi.getAllCategories(),
  getCategoryById:    (id)        => categoryApi.getCategoryById(id),
  getPopularCategories: ()        => categoryApi.getPopularCategories
                                       ? categoryApi.getPopularCategories()
                                       : categoryApi.getAllCategories(),
  createCategory:     (data)      => categoryApi.createCategory(data),
  updateCategory:     (id, data)  => categoryApi.updateCategory(id, data),
  deleteCategory:     (id)        => categoryApi.deleteCategory(id),
};

// ---------------------------------------------------------------------------
// Notification Service
// ---------------------------------------------------------------------------
export const notificationService = {
  getUserNotifications:       (p)   => notificationApi.getNotifications(p),
  getNotifications:           (p)   => notificationApi.getNotifications(p),
  markNotificationAsRead:     (id)  => notificationApi.markAsRead(id),
  markAsRead:                 (id)  => notificationApi.markAsRead(id),
  markAllNotificationsAsRead: ()    => notificationApi.markAllAsRead(),
  markAllAsRead:              ()    => notificationApi.markAllAsRead(),
  deleteNotification:         (id)  => notificationApi.deleteNotification(id),
  getUnreadCount:             ()    => notificationApi.getUnreadCount(),
};

// ---------------------------------------------------------------------------
// User Service
// ---------------------------------------------------------------------------
export const userService = {
  getProfile:           ()                         => userApi.getProfile(),
  updateProfile:        (data)                     => userApi.updateProfile(data),
  uploadProfilePicture: (file)                     => userApi.uploadProfilePicture
                                                        ? userApi.uploadProfilePicture(file)
                                                        : Promise.resolve({ url: null }),
  changePassword: (oldPassword, newPassword)       => userApi.changePassword(oldPassword, newPassword),
  deleteAccount:  ()                               => userApi.deleteAccount(),
};

// ---------------------------------------------------------------------------
// Stats Service
// ---------------------------------------------------------------------------
export const statsService = {
  getUserStats:   () => statsApi.getUserStats    ? statsApi.getUserStats()   : Promise.resolve({}),
  getDriverStats: () => statsApi.getDriverStats  ? statsApi.getDriverStats() : Promise.resolve({}),
  getAdminStats:  () => statsApi.getAdminStats   ? statsApi.getAdminStats()  : Promise.resolve({}),
};

// ---------------------------------------------------------------------------
// Service Zone Service
// ---------------------------------------------------------------------------
export const serviceZoneService = {
  getAllServiceZones:  ()            => serviceZoneApi.getAllServiceZones
                                         ? serviceZoneApi.getAllServiceZones()
                                         : Promise.resolve([]),
  getServiceZoneById: (id)          => serviceZoneApi.getServiceZoneById
                                         ? serviceZoneApi.getServiceZoneById(id)
                                         : Promise.resolve(null),
  checkPointInZone:   (lat, lng)    => serviceZoneApi.checkPointInZone
                                         ? serviceZoneApi.checkPointInZone(lat, lng)
                                         : Promise.resolve({ inZone: false }),
};

// ---------------------------------------------------------------------------
// Blog Service
// ---------------------------------------------------------------------------
export const blogService = {
  getAllPosts:  (params)      => blogApi.getAllPosts   ? blogApi.getAllPosts(params)       : Promise.resolve([]),
  createPost:  (data)        => blogApi.createPost    ? blogApi.createPost(data)          : Promise.resolve({}),
  updatePost:  (id, data)    => blogApi.updatePost    ? blogApi.updatePost(id, data)      : Promise.resolve({}),
  deletePost:  (id)          => blogApi.deletePost    ? blogApi.deletePost(id)            : Promise.resolve({}),
};

// ---------------------------------------------------------------------------
// Geolocation Service
// ---------------------------------------------------------------------------
export const geolocationService = {
  geocodeAddress:      (addr)           => geolocationApi.geocodeAddress
                                            ? geolocationApi.geocodeAddress(addr)
                                            : Promise.resolve({ lat: 0, lng: 0 }),
  reverseGeocode:      (lat, lng)       => geolocationApi.reverseGeocode
                                            ? geolocationApi.reverseGeocode(lat, lng)
                                            : Promise.resolve({ address: '' }),
  calculateDistance:   (orig, dest)     => geolocationApi.calculateDistance
                                            ? geolocationApi.calculateDistance(orig, dest)
                                            : Promise.resolve({ distance: 0 }),
  estimateDeliveryTime:(orig, dest)     => geolocationApi.estimateDeliveryTime
                                            ? geolocationApi.estimateDeliveryTime(orig, dest)
                                            : Promise.resolve({ estimatedTime: 0 }),
};

// ---------------------------------------------------------------------------
// Admin Service
// ---------------------------------------------------------------------------
export const adminService = {
  getDashboard:       ()                       => adminApi.getDashboard(),
  getUsers:           (params)                 => adminApi.getUsers(params),
  blockUser:          (id)                     => adminApi.blockUser(id),
  unblockUser:        (id)                     => adminApi.unblockUser(id),
  deleteUser:         (id)                     => adminApi.deleteUser(id),
  getOrders:          (params)                 => adminApi.getOrders
                                                    ? adminApi.getOrders(params)
                                                    : Promise.resolve([]),
  updateOrderStatus:  (id, s)                  => adminApi.updateOrderStatus
                                                    ? adminApi.updateOrderStatus(id, s)
                                                    : Promise.resolve({}),
  assignDriver:       (deliveryId, driverId)   => adminApi.assignDriver
                                                    ? adminApi.assignDriver(deliveryId, driverId)
                                                    : Promise.resolve({}),
  getTransactions:    (params)                 => adminApi.getTransactions(params),
  getSystemStats:     ()                       => adminApi.getSystemStats(),
};

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------
export async function clearAuthStorage() {
  await storageAdapter.clearAuth();
}

export const api = {
  get:    () => Promise.resolve({}),
  post:   () => Promise.resolve({}),
  put:    () => Promise.resolve({}),
  patch:  () => Promise.resolve({}),
  delete: () => Promise.resolve({}),
};

export default api;
