import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  createDelivraApi, 
  ReactNativeStorageAdapter 
} from 'delivra-shared';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

export const storageAdapter = new ReactNativeStorageAdapter(AsyncStorage);

const delivraApi = createDelivraApi(
  BASE_URL,
  storageAdapter,
  () => {}
);

export const authService = delivraApi.auth;
export const deliveryService = delivraApi.delivery;
export const driverService = delivraApi.driver;
export const categoryService = delivraApi.category;
export const notificationService = delivraApi.notification;
export const userService = delivraApi.user;
export const statsService = delivraApi.stats;
export const adminService = delivraApi.admin;
export const geolocationService = delivraApi.geolocation;
export const serviceZoneService = delivraApi.serviceZone;
export const blogService = delivraApi.blog;

export const CURRENCY = 'DA';

export default delivraApi;
