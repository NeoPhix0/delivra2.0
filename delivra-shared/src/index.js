/**
 * Delivra Shared - API et utilitaires partagés
 * Fonctionne sur web (React) et mobile (React Native)
 */

// API
const { createApiInstance } = require('./api/baseApi');
const { WebStorageAdapter, ReactNativeStorageAdapter } = require('./api/storage');

// Services
const { createAuthService } = require('./services/authService');
const { createDeliveryService } = require('./services/deliveryService');
const { createDriverService } = require('./services/driverService');
const { createCategoryService } = require('./services/categoryService');
const { createNotificationService } = require('./services/notificationService');
const { createUserService } = require('./services/userService');
const { createStatsService } = require('./services/statsService');
const { createServiceZoneService } = require('./services/serviceZoneService');
const { createBlogService } = require('./services/blogService');
const { createGeolocationService } = require('./services/geolocationService');
const { createAdminService } = require('./services/adminService');

// Utils
const apiHelpers = require('./utils/apiHelpers');

/**
 * Factory pour initialiser tous les services
 * Utilisation :
 * const delivraApi = createDelivraApi(baseURL, storageAdapter, onUnauthorized);
 */
const createDelivraApi = (baseURL, storageAdapter, onUnauthorized, prebuiltAxiosInstance) => {
  // Use a pre-built axios instance if provided (e.g. from browser context to avoid CJS/ESM issues)
  // otherwise create one internally
  const api = prebuiltAxiosInstance || createApiInstance(baseURL, storageAdapter);

  // Ajouter le callback non autorisé
  if (onUnauthorized) {
    storageAdapter.onUnauthorized = onUnauthorized;
  }

  return {
    api,
    auth: createAuthService(api, storageAdapter),
    delivery: createDeliveryService(api),
    driver: createDriverService(api),
    category: createCategoryService(api),
    notification: createNotificationService(api),
    user: createUserService(api),
    stats: createStatsService(api),
    serviceZone: createServiceZoneService(api),
    blog: createBlogService(api),
    geolocation: createGeolocationService(api),
    admin: createAdminService(api),
  };
};

// Exports CommonJS
module.exports = {
  createApiInstance,
  WebStorageAdapter,
  ReactNativeStorageAdapter,
  createAuthService,
  createDeliveryService,
  createDriverService,
  createCategoryService,
  createNotificationService,
  createUserService,
  createStatsService,
  createServiceZoneService,
  createBlogService,
  createGeolocationService,
  createAdminService,
  createDelivraApi,
  apiHelpers,
};
