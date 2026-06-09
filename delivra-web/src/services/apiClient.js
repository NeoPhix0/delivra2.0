/**
 * API CLIENT - Initializes delivra-shared with the real backend
 * Single source of truth for all service instances in delivra-web
 */
import axios from 'axios';
import { WebStorageAdapter } from './webStorageAdapter';
import { createDelivraApi } from 'delivra-shared';

export const storageAdapter = new WebStorageAdapter();

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const onUnauthorized = () => {
  storageAdapter.clearAuth();
  window.location.href = '/login';
};

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

axiosInstance.interceptors.request.use(async (config) => {
  try {
    const token = await storageAdapter.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (e) {}
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401) {
      await storageAdapter.clearAuth();
      onUnauthorized();
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'An error occurred';
    return Promise.reject(new Error(message));
  }
);

const delivraApi = createDelivraApi(API_URL, storageAdapter, onUnauthorized, axiosInstance);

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
