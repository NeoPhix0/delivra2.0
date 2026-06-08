/**
 * Routes Drivers (public lookup)
 * Permet de consulter les profils et la disponibilité des chauffeurs
 */

const express = require('express');
const router = express.Router();
const { getAvailableDriversHandler, getDriverByIdHandler } = require('../controllers/driversController');
const { authenticate } = require('../middlewares/authMiddleware');

// Toutes ces routes nécessitent authentification
router.use(authenticate);

/**
 * @route   GET /drivers/available
 * @desc    Liste des chauffeurs disponibles (en ligne + disponibles)
 * @access  Private
 * NOTE: Must be declared BEFORE /:id
 */
router.get('/available', getAvailableDriversHandler);

/**
 * @route   GET /drivers/:id
 * @desc    Profil public d'un chauffeur par son userId
 * @access  Private
 */
router.get('/:id', getDriverByIdHandler);

module.exports = router;
