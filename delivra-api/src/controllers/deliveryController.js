/**
 * Contrôleur Delivery
 * Gère les requêtes HTTP pour les livraisons
 */

const logger = require('../config/logger');
const {
  createDelivery,
  getAllDeliveries,
  getDeliveryById,
  updateDelivery,
  updateDeliveryStatus,
  assignDriverToDelivery,
  cancelDelivery,
  getClientDeliveries,
  getDeliveryHistory,
} = require('../services/deliveryService');

/**
 * Créer une nouvelle livraison
 * @route   POST /deliveries
 * @desc    Crée une livraison pour le client connecté
 * @access  Private (CLIENT)
 */
const createDeliveryHandler = async (req, res) => {
  try {
    const {
      pickupAddress, deliveryAddress,
      pickupLat, pickupLng, deliveryLat, deliveryLng,
      notes, categoryId, weight, totalPrice,
    } = req.body;

    const delivery = await createDelivery(
      {
        pickupAddress: pickupAddress.trim(),
        deliveryAddress: deliveryAddress.trim(),
        pickupLat: pickupLat ?? null,
        pickupLng: pickupLng ?? null,
        deliveryLat: deliveryLat ?? null,
        deliveryLng: deliveryLng ?? null,
        notes: notes ? notes.trim() : null,
        categoryId: categoryId ? Number(categoryId) : undefined,
        weight: weight != null ? Number(weight) : undefined,
        totalPrice: totalPrice != null ? Number(totalPrice) : undefined,
      },
      req.user.userId
    );

    res.status(201).json({
      message: 'Livraison créée avec succès',
      delivery,
    });
  } catch (error) {
    console.error('[DeliveryController]', error);
    res.status(500).json({
      message: 'Erreur interne du serveur',
    });
  }
};

/**
 * Mettre à jour les champs d'une livraison (rating, review, etc.)
 * @route   PUT /deliveries/:id
 * @access  Private
 */
const updateDeliveryHandler = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'ID invalide' });

    const role = req.user.role;
    const userId = req.user.userId;

    // DRIVER has no access to this general-update endpoint
    if (role === 'DRIVER') {
      return res.status(403).json({ message: 'Accès non autorisé' });
    }

    const delivery = await getDeliveryById(id);

    // CLIENT can only update their own delivery
    if (role === 'CLIENT' && delivery.clientId !== userId) {
      return res.status(403).json({ message: 'Accès non autorisé' });
    }

    const allowed = {};
    const { rating, review, totalPrice, categoryId, notes, status } = req.body;

    if (role === 'CLIENT') {
      // CLIENT: only rating and review, and only on their own DELIVERED orders
      if (delivery.status !== 'DELIVERED') {
        return res.status(400).json({ message: 'Vous ne pouvez noter qu\'une livraison terminée' });
      }
      if (rating != null) allowed.rating = Number(rating);
      if (review != null) allowed.review = String(review);
      // Client cancellations must use PATCH /deliveries/:id/cancel (enforces state machine)
    } else if (role === 'ADMIN') {
      // ADMIN: full field access
      if (rating != null)     allowed.rating     = Number(rating);
      if (review != null)     allowed.review     = String(review);
      if (totalPrice != null) allowed.totalPrice = Number(totalPrice);
      if (categoryId != null) allowed.categoryId = Number(categoryId);
      if (notes != null)      allowed.notes      = String(notes);
      const VALID_STATUSES = ['PENDING','ACCEPTED','PICKED_UP','ON_THE_WAY','DELIVERED','CANCELLED'];
      if (status != null) {
        if (!VALID_STATUSES.includes(status)) {
          return res.status(400).json({ message: 'Statut invalide' });
        }
        allowed.status = status;
      }
    }

    const updated = await updateDelivery(id, allowed);
    res.status(200).json({ message: 'Livraison mise à jour', delivery: updated });
  } catch (error) {
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({ message: 'Livraison non trouvée' });
    }
    if (error.message === 'Statut invalide') {
      return res.status(400).json({ message: 'Statut invalide' });
    }
    if (error.message === 'Note invalide (1-5)') {
      return res.status(400).json({ message: 'La note doit être un entier entre 1 et 5' });
    }
    console.error('[updateDeliveryHandler]', error);
    res.status(500).json({ message: 'Erreur lors de la mise à jour de la livraison' });
  }
};

/**
 * Récupérer toutes les livraisons
 * @route   GET /deliveries
 * @desc    Récupère toutes les livraisons (avec filtres optionnels)
 * @access  Private (ADMIN, DRIVER)
 */
const getAllDeliveriesHandler = async (req, res) => {
  try {
    const { status, clientId, driverId } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const filters = {};
    if (status) filters.status = status;
    if (clientId) filters.clientId = clientId;
    if (driverId) filters.driverId = driverId;

    // Si l'utilisateur est un client, il ne voit que ses livraisons
    if (req.user.role === 'CLIENT') {
      filters.clientId = req.user.userId;
    }

    // Si l'utilisateur est un driver, il ne voit que ses livraisons assignées
    if (req.user.role === 'DRIVER') {
      filters.driverId = req.user.userId;
    }

    const result = await getAllDeliveries(filters, page, limit);

    res.status(200).json({
      deliveries: result.deliveries,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      limit: result.limit,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des livraisons:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des livraisons',
    });
  }
};

/**
 * Récupérer une livraison par ID
 * @route   GET /deliveries/:id
 * @desc    Récupère les détails d'une livraison spécifique
 * @access  Private
 */
const getDeliveryByIdHandler = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'ID invalide' });

    const delivery = await getDeliveryById(id);

    // Vérification des droits d'accès
    if (req.user.role === 'CLIENT' && delivery.clientId !== req.user.userId) {
      return res.status(403).json({
        message: 'Accès non autorisé',
      });
    }

    if (req.user.role === 'DRIVER' && delivery.driverId !== req.user.userId) {
      return res.status(403).json({
        message: 'Accès non autorisé',
      });
    }

    res.status(200).json({
      delivery,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la livraison:', error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    res.status(500).json({
      message: 'Erreur lors de la récupération de la livraison',
    });
  }
};

/**
 * Mettre à jour le statut d'une livraison
 * @route   PATCH /deliveries/:id/status
 * @desc    Met à jour le statut d'une livraison
 * @access  Private (DRIVER, ADMIN)
 */
const updateDeliveryStatusHandler = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'ID invalide' });
    const { status } = req.body;

    const delivery = await getDeliveryById(id);

    // Vérification des droits d'accès
    if (req.user.role === 'DRIVER' && delivery.driverId !== req.user.userId) {
      return res.status(403).json({
        message: 'Vous n\'êtes pas autorisé à modifier cette livraison',
      });
    }

    const updatedDelivery = await updateDeliveryStatus(id, status);

    res.status(200).json({
      message: 'Statut mis à jour avec succès',
      delivery: updatedDelivery,
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Statut invalide') {
      return res.status(400).json({
        message: 'Statut invalide',
      });
    }
    if (error.message === 'Transition de statut non autorisée') {
      return res.status(400).json({
        message: error.message,
      });
    }
    res.status(500).json({
      message: 'Erreur lors de la mise à jour du statut',
    });
  }
};

/**
 * Assigner un chauffeur à une livraison
 * @route   PATCH /deliveries/:id/assign
 * @desc    Assigne un chauffeur à une livraison
 * @access  Private (ADMIN)
 */
const assignDriverHandler = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'ID de livraison invalide' });

    const driverIdRaw = req.body.driverId;
    const driverId = parseInt(driverIdRaw, 10);

    if (!driverIdRaw || isNaN(driverId)) {
      return res.status(400).json({
        message: 'L\'ID du chauffeur est requis et doit être un nombre',
      });
    }

    const updatedDelivery = await assignDriverToDelivery(id, driverId);

    res.status(200).json({
      message: 'Chauffeur assigné avec succès',
      delivery: updatedDelivery,
    });
  } catch (error) {
    console.error('Erreur lors de l\'assignation du chauffeur:', error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Chauffeur invalide') {
      return res.status(400).json({
        message: 'Chauffeur invalide : l\'utilisateur n\'existe pas ou n\'est pas un chauffeur',
      });
    }
    if (error.message === 'Livraison déjà assignée') {
      return res.status(400).json({
        message: 'Cette livraison est déjà assignée à un chauffeur',
      });
    }
    if (error.message === 'Chauffeur déjà assigné à cette livraison') {
      return res.status(400).json({
        message: 'Ce chauffeur est déjà assigné à cette livraison',
      });
    }
    res.status(500).json({
      message: 'Erreur lors de l\'assignation du chauffeur',
    });
  }
};

/**
 * Annuler une livraison par le client
 * @route   PATCH /deliveries/:id/cancel
 * @desc    Annule une livraison si elle est encore annulable
 * @access  Private (CLIENT)
 */
const cancelDeliveryHandler = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ message: 'ID invalide' });
    const userId = req.user.userId;

    const delivery = await cancelDelivery(id, userId);

    res.status(200).json({
      message: 'Livraison annulée avec succès',
      delivery,
    });
  } catch (error) {
    logger.error(error);
    if (error.message === 'Livraison non trouvée') {
      return res.status(404).json({
        message: 'Livraison non trouvée',
      });
    }
    if (error.message === 'Non autorisé') {
      return res.status(403).json({
        message: 'Non autorisé',
      });
    }
    if (error.message === 'Cette livraison ne peut plus être annulée') {
      return res.status(400).json({
        message: 'Cette livraison ne peut plus être annulée',
      });
    }
    res.status(500).json({
      message: 'Erreur lors de l\'annulation de la livraison',
    });
  }
};

/**
 * Récupère les livraisons du client connecté
 * @route   GET /client/deliveries
 * @access  Private (CLIENT)
 */
const getClientDeliveriesHandler = async (req, res) => {
  try {
    const clientId = req.user.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const result = await getClientDeliveries(clientId, page, limit);

    res.status(200).json({
      deliveries: result.deliveries,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      limit: result.limit,
    });
  } catch (error) {
    console.error('Erreur getClientDeliveries:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des livraisons' });
  }
};

/**
 * Récupère l'historique des livraisons du client connecté
 * @route   GET /deliveries/history
 * @access  Private (CLIENT)
 */
const getDeliveryHistoryHandler = async (req, res) => {
  try {
    const clientId = req.user.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const result = await getDeliveryHistory(clientId, page, limit);

    res.status(200).json({
      deliveries: result.deliveries,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
      limit: result.limit,
    });
  } catch (error) {
    console.error('Erreur getDeliveryHistory:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de l\'historique' });
  }
};

module.exports = {
  createDeliveryHandler,
  getAllDeliveriesHandler,
  getDeliveryByIdHandler,
  updateDeliveryHandler,
  updateDeliveryStatusHandler,
  cancelDeliveryHandler,
  assignDriverHandler,
  getClientDeliveriesHandler,
  getDeliveryHistoryHandler,
};
