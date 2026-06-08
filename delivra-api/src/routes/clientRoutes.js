/**
 * Routes Client
 * Endpoints dédiés aux clients connectés
 */

const express = require('express');
const router = express.Router();
const { getClientDeliveriesHandler } = require('../controllers/deliveryController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

/**
 * @route   GET /client/deliveries
 * @desc    Livraisons du client connecté
 * @access  Private (CLIENT)
 */
router.get('/deliveries', authenticate, authorize('CLIENT'), getClientDeliveriesHandler);

module.exports = router;
