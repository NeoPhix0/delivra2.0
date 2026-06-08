/**
 * UNIFIED AUTH SERVICE - Mock authentication with role-based emails
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API backend
 */

// Mock users database
const MOCK_USERS = {
  'admin@delivra.com': {
    id: 'admin-001',
    email: 'admin@delivra.com',
    full_name: 'Admin User',
    role: 'admin',
  },
  'driver@delivra.com': {
    id: 'driver-001',
    email: 'driver@delivra.com',
    full_name: 'Driver User',
    role: 'driver',
  },
  'client@delivra.com': {
    id: 'client-001',
    email: 'client@delivra.com',
    full_name: 'Client User',
    role: 'client',
  },
};

// Mock password (can be used for future validation)
const MOCK_PASSWORD = '123456'; // eslint-disable-line no-unused-vars

export const createAuthService = (api, storageAdapter) => {
  const authService = {
    /**
     * Login with email and password (mock)
     * Returns standardized user object with role
     */
    async login(credentials) {
      const { email, password } = credentials; // eslint-disable-line no-unused-vars
      
      // Mock authentication - check email (password ignored in mock)
      const mockUser = MOCK_USERS[email];
      
      if (!mockUser) {
        throw new Error('Invalid email or password');
      }
      
      // Password validation (mock - accepts any password)
      // In production, validate against MOCK_PASSWORD or real backend
      
      // Generate mock token
      const token = `mock-token-${Date.now()}-${mockUser.id}`;
      
      // Create user object with token
      const user = {
        id: mockUser.id,
        email: mockUser.email,
        full_name: mockUser.full_name,
        role: mockUser.role,
        token,
      };
      
      // Store in storage adapter
      await storageAdapter.setToken(token);
      await storageAdapter.setUser(user);
      
      return { token, user };
    },

    /**
     * Register new user (mock)
     */
    async register(userData) {
      const { email, full_name, role = 'client' } = userData;
      
      // Generate mock user
      const user = {
        id: `user-${Date.now()}`,
        email,
        full_name: full_name || email.split('@')[0],
        role,
      };
      
      const token = `mock-token-${Date.now()}-${user.id}`;
      user.token = token;
      
      // Store in storage adapter
      await storageAdapter.setToken(token);
      await storageAdapter.setUser(user);
      
      return { token, user };
    },

    /**
     * Logout and clear session
     */
    async logout() {
      await storageAdapter.clearAuth();
    },

    /**
     * Get current user from storage
     */
    async getCurrentUser() {
      return await storageAdapter.getUser();
    },

    /**
     * Get stored user (alias for getCurrentUser)
     */
    async getStoredUser() {
      return await storageAdapter.getUser();
    },

    /**
     * Check if user is authenticated
     */
    async isAuthenticated() {
      const token = await storageAdapter.getToken();
      const user = await storageAdapter.getUser();
      return !!token && !!user;
    },

    /**
     * Get current token
     */
    async getToken() {
      return await storageAdapter.getToken();
    },

    /**
     * Get user role
     */
    async getUserRole() {
      const user = await storageAdapter.getUser();
      return user?.role || null;
    },

    /**
     * Forgot password (mock)
     */
    async forgotPassword(email) {
      return { message: 'Password reset email sent (mock)' };
    },

    /**
     * Reset password (mock)
     */
    async resetPassword(token, password) {
      return { message: 'Password reset successful (mock)' };
    },

    /**
     * Verify email (mock)
     */
    async verifyEmail(token) {
      return { message: 'Email verified successfully (mock)' };
    },

    /**
     * Refresh token (mock)
     */
    async refreshToken() {
      const user = await storageAdapter.getUser();
      if (!user) {
        throw new Error('No user session found');
      }
      const newToken = `mock-token-${Date.now()}-${user.id}`;
      await storageAdapter.setToken(newToken);
      return { token: newToken };
    },
  };

  return authService;
};
