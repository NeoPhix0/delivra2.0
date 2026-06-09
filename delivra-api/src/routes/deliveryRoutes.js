/**
 * Routes Delivery
 * Définit les endpoints pour la gestion des livraisons
 */

const express = require('express');
const router = express.Router();
const {
  createDeliveryHandler,
  getAllDeliveriesHandler,
  getDeliveryByIdHandler,
  updateDeliveryHandler,
  updateDeliveryStatusHandler,
  cancelDeliveryHandler,
  assignDriverHandler,
  getDeliveryHistoryHandler,
} = require('../controllers/deliveryController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateMiddleware');
const {
  createDeliverySchema,
  updateStatusSchema,
} = require('../validators/deliveryValidator');

/**
 * @route   POST /deliveries
 * @desc    Créer une nouvelle livraison
 * @access  Private (CLIENT)
 */
router.post('/', authenticate, authorize('CLIENT'), validate(createDeliverySchema), createDeliveryHandler);

/**
 * @route   GET /deliveries
 * @desc    Récupérer toutes les livraisons
 * @access  Private (ADMIN, DRIVER, CLIENT)
 */
router.get('/', authenticate, getAllDeliveriesHandler);

/**
 * @route   GET /deliveries/history
 * @desc    Historique des livraisons terminées du client connecté
 * @access  Private (CLIENT)
 * NOTE: Must be declared BEFORE /:id to avoid Express matching 'history' as an ID param
 */
router.get('/history', authenticate, authorize('CLIENT'), getDeliveryHistoryHandler);

/**
 * @route   GET /deliveries/:id
 * @desc    Récupérer une livraison par ID
 * @access  Private
 */
router.get('/:id', authenticate, getDeliveryByIdHandler);

/**
 * @route   PUT /deliveries/:id
 * @desc    Mettre à jour les champs d'une livraison (rating, review, totalPrice…)
 * @access  Private
 */
router.put('/:id', authenticate, updateDeliveryHandler);

/**
 * @route   PATCH /deliveries/:id/status
 * @desc    Mettre à jour le statut d'une livraison
 * @access  Private (DRIVER, ADMIN)
 */
router.patch('/:id/status', authenticate, authorize('DRIVER', 'ADMIN'), validate(updateStatusSchema), updateDeliveryStatusHandler);

/**
 * @route   PATCH /deliveries/:id/cancel
 * @desc    Annuler une livraison (client uniquement)
 * @access  Private (CLIENT)
 */
router.patch('/:id/cancel', authenticate, authorize('CLIENT'), cancelDeliveryHandler);

/**
 * @route   PATCH /deliveries/:id/assign
 * @desc    Assigner un chauffeur à une livraison
 * @access  Private (ADMIN)
 */
router.patch('/:id/assign', authenticate, authorize('ADMIN'), assignDriverHandler);

module.exports = router;
