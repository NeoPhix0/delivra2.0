let axios;
try {
  const _axiosLib = require('axios/dist/node/axios.cjs');
  axios = _axiosLib.default || _axiosLib;
} catch (_e) {
  const _axiosLib = require('axios');
  axios = _axiosLib.default || _axiosLib;
}

const createApiInstance = (baseURL, storageAdapter) => {
  const instance = axios.create({
    baseURL,
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000,
  });

  // Request interceptor — attach JWT token
  instance.interceptors.request.use(async (config) => {
    try {
      const token = await storageAdapter.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {}
    return config;
  });

  // Response interceptor — handle 401
  instance.interceptors.response.use(
    (response) => response.data,
    async (error) => {
      if (error.response?.status === 401) {
        await storageAdapter.clearAuth();
        if (storageAdapter.onUnauthorized) {
          storageAdapter.onUnauthorized();
        }
      }
      const message =
        error.response?.data?.message ||
        error.message ||
        'An error occurred';
      return Promise.reject(new Error(message));
    }
  );

  return instance;
};

module.exports = { createApiInstance };