/**
 * API CLIENT - Initializes delivra-shared with the real backend
 * Single source of truth for all service instances in delivra-web
 */
import { WebStorageAdapter } from './webStorageAdapter';

// CJS interop: webpack/Babel transform the default import from a CJS module
// eslint-disable-next-line import/no-extraneous-dependencies
import delivraShared from 'delivra-shared';

const { createDelivraApi } = delivraShared;

export const storageAdapter = new WebStorageAdapter();

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const onUnauthorized = () => {
  storageAdapter.clearAuth();
  window.location.href = '/login';
};

const delivraApi = createDelivraApi(API_URL, storageAdapter, onUnauthorized);

export const authService      = delivraApi.auth;
export const deliveryApi      = delivraApi.delivery;
export const driverApi        = delivraApi.driver;
export const categoryApi      = delivraApi.category;
export const notificationApi  = delivraApi.notification;
export const userApi          = delivraApi.user;
export const statsApi         = delivraApi.stats;
export const serviceZoneApi   = delivraApi.serviceZone;
export const blogApi          = delivraApi.blog;
export const geolocationApi   = delivraApi.geolocation;
export const adminApi         = delivraApi.admin;

export default delivraApi;
