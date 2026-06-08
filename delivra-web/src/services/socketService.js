/**
 * MOCK SOCKET SERVICE - Placeholder pour nouvelle intégration backend
 * TODO: Remplacer par nouvelle implémentation avec nouvelle API
 */

// TODO: Intégrer nouveau service Socket.io avec nouvelle architecture backend
console.warn('[TODO] delivra-web/src/services/socketService.js - À reconnecter avec nouvelle API backend');

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.userId = null;
    this.deliveryCallbacks = new Map();
    this.notificationCallbacks = [];
  }

  // Connect to Socket.io server
  connect(token, userId) {
    console.warn('[TODO] SocketService.connect - À reconnecter avec nouvelle API backend');
    return Promise.resolve({ userId });
  }

  // Disconnect from Socket.io server
  disconnect() {
    console.warn('[TODO] SocketService.disconnect - À reconnecter avec nouvelle API backend');
    this.connected = false;
    this.userId = null;
  }

  // Setup event listeners for real-time updates
  setupEventListeners() {
    console.warn('[TODO] SocketService.setupEventListeners - À reconnecter avec nouvelle API backend');
  }

  // Join a delivery room for real-time tracking
  joinDelivery(deliveryId) {
    console.warn('[TODO] SocketService.joinDelivery - À reconnecter avec nouvelle API backend');
  }

  // Leave a delivery room
  leaveDelivery(deliveryId) {
    console.warn('[TODO] SocketService.leaveDelivery - À reconnecter avec nouvelle API backend');
  }

  // Update driver location (for drivers)
  updateLocation(deliveryId, lat, lng) {
    console.warn('[TODO] SocketService.updateLocation - À reconnecter avec nouvelle API backend');
  }

  // Register callback for specific delivery updates
  onDeliveryUpdate(deliveryId, callback) {
    console.warn('[TODO] SocketService.onDeliveryUpdate - À reconnecter avec nouvelle API backend');
    this.deliveryCallbacks.set(deliveryId, callback);
  }

  // Remove delivery callback
  offDeliveryUpdate(deliveryId) {
    this.deliveryCallbacks.delete(deliveryId);
  }

  // Register notification callback
  onNotification(callback) {
    this.notificationCallbacks.push(callback);
  }

  // Remove notification callback
  offNotification(callback) {
    const index = this.notificationCallbacks.indexOf(callback);
    if (index > -1) {
      this.notificationCallbacks.splice(index, 1);
    }
  }

  // Generic event emitter
  emit(event, data) {
    const customEvent = new CustomEvent(`socket:${event}`, { detail: data });
    window.dispatchEvent(customEvent);
  }

  // Generic event listener
  on(event, callback) {
    window.addEventListener(`socket:${event}`, (e) => callback(e.detail));
  }

  // Generic event remover
  off(event, callback) {
    window.removeEventListener(`socket:${event}`, (e) => callback(e.detail));
  }

  // Check if connected
  isConnected() {
    return false;
  }

  // Get current user ID
  getUserId() {
    return this.userId;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
