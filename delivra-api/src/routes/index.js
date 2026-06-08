/**
 * Routes principales de l'application
 * Définit tous les endpoints de l'API
 */

const express = require('express');
const router = express.Router();
const { healthCheck } = require('../controllers/healthController');

/**
 * @route   GET /
 * @desc    Vérifie que l'API fonctionne
 * @access  Public
 */
router.get('/', healthCheck);

// Imports des sous-routes
const authRoutes = require('./authRoutes');
const deliveryRoutes = require('./deliveryRoutes');
const driverRoutes = require('./driverRoutes');
const driversRoutes = require('./driversRoutes');
const userRoutes = require('./userRoutes');
const notificationRoutes = require('./notificationRoutes');
const categoryRoutes = require('./categoryRoutes');
const statsRoutes = require('./statsRoutes');
const adminRoutes = require('./adminRoutes');
const clientRoutes = require('./clientRoutes');

// Enregistrement des sous-routes
router.use('/auth', authRoutes);
router.use('/deliveries', deliveryRoutes);
router.use('/driver', driverRoutes);
router.use('/drivers', driversRoutes);
router.use('/users', userRoutes);
router.use('/notifications', notificationRoutes);
router.use('/categories', categoryRoutes);
router.use('/stats', statsRoutes);
router.use('/admin', adminRoutes);
router.use('/client', clientRoutes);

module.exports = router;