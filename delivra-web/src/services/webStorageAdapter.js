/**
 * WEB STORAGE ADAPTER - localStorage wrapper for web
 * Compatible with delivra-shared's storage interface
 */

export class WebStorageAdapter {
  async getToken() {
    return localStorage.getItem('authToken');
  }

  async setToken(token) {
    localStorage.setItem('authToken', token);
  }

  async clearToken() {
    localStorage.removeItem('authToken');
  }

  async getRefreshToken() {
    return localStorage.getItem('refreshToken');
  }

  async setRefreshToken(token) {
    localStorage.setItem('refreshToken', token);
  }

  async clearAuth() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userId');
  }

  async getUser() {
    const userId = localStorage.getItem('userId');
    if (!userId) return null;

    const userName = localStorage.getItem('userName');
    return {
      id: userId,
      role: localStorage.getItem('userRole'),
      fullName: userName,
      full_name: userName,
      email: localStorage.getItem('userEmail'),
    };
  }

  async setUser(user) {
    const role = (user.role || '').toLowerCase();
    const name = user.fullName || user.full_name || user.email?.split('@')[0] || '';

    localStorage.setItem('userId', String(user.id));
    localStorage.setItem('userRole', role);
    localStorage.setItem('userName', name);
    localStorage.setItem('userEmail', user.email || '');
    localStorage.setItem('isAuthenticated', 'true');
  }

  async setOnUnauthorizedCallback(callback) {
    this.onUnauthorized = callback;
  }
}

export default WebStorageAdapter;
