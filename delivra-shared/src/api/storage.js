class WebStorageAdapter {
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
    ['authToken','refreshToken','isAuthenticated',
     'userRole','userName','userEmail','userId']
      .forEach(k => localStorage.removeItem(k));
  }
  async getUser() {
    const id = localStorage.getItem('userId');
    if (!id) return null;
    return {
      id,
      role: localStorage.getItem('userRole'),
      full_name: localStorage.getItem('userName'),
      email: localStorage.getItem('userEmail'),
    };
  }
  async setUser(user) {
    localStorage.setItem('userId', String(user.id));
    localStorage.setItem('userRole', user.role);
    localStorage.setItem('userName', user.full_name || user.email?.split('@')[0] || '');
    localStorage.setItem('userEmail', user.email || '');
    localStorage.setItem('isAuthenticated', 'true');
  }
  async setOnUnauthorizedCallback(callback) {
    this.onUnauthorized = callback;
  }
}

class ReactNativeStorageAdapter {
  constructor(asyncStorage) {
    this.storage = asyncStorage;
  }
  async getToken() {
    return await this.storage.getItem('authToken');
  }
  async setToken(token) {
    await this.storage.setItem('authToken', token);
  }
  async clearToken() {
    await this.storage.removeItem('authToken');
  }
  async getRefreshToken() {
    return await this.storage.getItem('refreshToken');
  }
  async setRefreshToken(token) {
    await this.storage.setItem('refreshToken', token);
  }
  async clearAuth() {
    await this.storage.multiRemove([
      'authToken','refreshToken','isAuthenticated',
      'userRole','userName','userEmail','userId'
    ]);
  }
  async getUser() {
    const [id, role, full_name, email] = await Promise.all([
      this.storage.getItem('userId'),
      this.storage.getItem('userRole'),
      this.storage.getItem('userName'),
      this.storage.getItem('userEmail'),
    ]);
    if (!id) return null;
    return { id, role, full_name, email };
  }
  async setUser(user) {
    await this.storage.multiSet([
      ['userId', String(user.id)],
      ['userRole', user.role],
      ['userName', user.full_name || user.email?.split('@')[0] || ''],
      ['userEmail', user.email || ''],
      ['isAuthenticated', 'true'],
    ]);
  }
  async setOnUnauthorizedCallback(callback) {
    this.onUnauthorized = callback;
  }
}

module.exports = { WebStorageAdapter, ReactNativeStorageAdapter };