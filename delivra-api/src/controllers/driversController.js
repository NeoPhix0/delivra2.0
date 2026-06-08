/**
 * Contrôleur Drivers (public lookup)
 * Permet aux clients de consulter les chauffeurs disponibles
 */

const logger = require('../config/logger');
const { getAvailableDrivers, getDriverById } = require('../services/driversService');

/**
 * Récupère la liste des chauffeurs disponibles
 * @route   GET /drivers/available
 * @access  Private
 */
const getAvailableDriversHandler = async (req, res) => {
  try {
    const { vehicleType } = req.query;
    const drivers = await getAvailableDrivers({ vehicleType });

    res.status(200).json({ success: true, data: drivers });
  } catch (error) {
    logger.error(error);
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération des chauffeurs disponibles' });
  }
};

/**
 * Récupère le profil public d'un chauffeur par son userId
 * @route   GET /drivers/:id
 * @access  Private
 */
const getDriverByIdHandler = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'ID invalide' });

    const driver = await getDriverById(id);

    res.status(200).json({ success: true, data: driver });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Chauffeur non trouvé') {
      return res.status(404).json({ success: false, message: 'Chauffeur non trouvé' });
    }
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération du chauffeur' });
  }
};

module.exports = {
  getAvailableDriversHandler,
  getDriverByIdHandler,
};
