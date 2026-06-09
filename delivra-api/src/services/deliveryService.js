/**
 * Service Delivery
 * Logique métier pour la gestion des livraisons
 */

const { randomUUID } = require('crypto');
const { prisma } = require('../config/prisma');

/**
 * Créer une nouvelle livraison
 * @param {Object} deliveryData - Données de la livraison
 * @param {string} userId - ID de l'utilisateur client
 * @returns {Promise<Object>} Livraison créée
 */
const createDelivery = async (deliveryData, userId) => {
  try {
    const trackingNumber = `DLV-${randomUUID().replace(/-/g, '').substring(0, 12).toUpperCase()}`;

    const data = {
      trackingNumber,
      pickupAddress: deliveryData.pickupAddress,
      deliveryAddress: deliveryData.deliveryAddress,
      pickupLat: deliveryData.pickupLat ?? null,
      pickupLng: deliveryData.pickupLng ?? null,
      deliveryLat: deliveryData.deliveryLat ?? null,
      deliveryLng: deliveryData.deliveryLng ?? null,
      notes: deliveryData.notes ?? null,
      clientId: userId,
      status: 'PENDING',
    };

    if (deliveryData.categoryId) data.categoryId = deliveryData.categoryId;
    if (deliveryData.weight != null) data.weight = deliveryData.weight;
    if (deliveryData.totalPrice != null) data.totalPrice = deliveryData.totalPrice;

    const delivery = await prisma.delivery.create({
      data,
      include: {
        client: {
          select: { id: true, email: true, fullName: true, phone: true },
        },
        category: {
          select: { id: true, name: true, displayName: true, icon: true, color: true },
        },
      },
    });

    return delivery;
  } catch (error) {
    console.error('Erreur lors de la création de la livraison:', error);
    throw error;
  }
};

/**
 * Récupérer toutes les livraisons (avec pagination)
 * @param {Object} filters - Filtres optionnels (status, clientId, driverId)
 * @param {number} page - Numéro de page (défaut: 1)
 * @param {number} limit - Nombre d'éléments par page (défaut: 20, max: 100)
 * @returns {Promise<Object>} Liste paginée des livraisons + métadonnées
 */
const getAllDeliveries = async (filters = {}, page = 1, limit = 20) => {
  try {
    const where = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.clientId) {
      where.clientId = filters.clientId;
    }

    if (filters.driverId) {
      where.driverId = filters.driverId;
    }

    // Limiter le nombre d'éléments par page à 100 maximum
    const safeLimit = Math.min(limit, 100);
    const skip = (page - 1) * safeLimit;

    const [deliveries, total] = await prisma.$transaction([
      prisma.delivery.findMany({
        where,
        skip,
        take: safeLimit,
        include: {
          client: {
            select: {
              id: true,
              email: true,
              fullName: true,
              phone: true,
            },
          },
          driver: {
            select: {
              id: true,
              email: true,
              fullName: true,
              phone: true,
              driverProfile: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      prisma.delivery.count({ where }),
    ]);

    return {
      deliveries,
      total,
      page,
      limit: safeLimit,
      totalPages: Math.ceil(total / safeLimit),
    };
  } catch (error) {
    console.error('Erreur lors de la récupération des livraisons:', error);
    throw new Error('Erreur lors de la récupération des livraisons');
  }
};

/**
 * Récupérer une livraison par ID
 * @param {string} deliveryId - ID de la livraison
 * @returns {Promise<Object>} Livraison
 */
const getDeliveryById = async (deliveryId) => {
  try {
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        client: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
          },
        },
        driver: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            driverProfile: true,
          },
        },
        notifications: true,
      },
    });

    if (!delivery) {
      throw new Error('Livraison non trouvée');
    }

    return delivery;
  } catch (error) {
    console.error('Erreur lors de la récupération de la livraison:', error);
    throw error;
  }
};

/**
 * Règles de transition de statut autorisées
 * Définit les transitions valides entre les statuts de livraison
 */
const STATUS_TRANSITIONS = {
  PENDING: ['ACCEPTED', 'CANCELLED'],
  ACCEPTED: ['PICKED_UP', 'CANCELLED'],
  PICKED_UP: ['ON_THE_WAY', 'CANCELLED'],
  ON_THE_WAY: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [], // Statut final
  CANCELLED: [], // Statut final
};

/**
 * Vérifie si une transition de statut est autorisée
 * @param {string} currentStatus - Statut actuel
 * @param {string} newStatus - Nouveau statut
 * @returns {boolean} True si la transition est autorisée
 */
const isValidStatusTransition = (currentStatus, newStatus) => {
  const allowedTransitions = STATUS_TRANSITIONS[currentStatus];
  return allowedTransitions && allowedTransitions.includes(newStatus);
};

/**
 * Mettre à jour le statut d'une livraison
 * @param {string} deliveryId - ID de la livraison
 * @param {string} status - Nouveau statut
 * @returns {Promise<Object>} Livraison mise à jour
 */
const updateDeliveryStatus = async (deliveryId, status) => {
  try {
    // Vérification que le statut est valide
    const validStatuses = ['PENDING', 'ACCEPTED', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      throw new Error('Statut invalide');
    }

    // Récupération de la livraison actuelle pour vérifier la transition
    const currentDelivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      select: { status: true },
    });

    if (!currentDelivery) {
      throw new Error('Livraison non trouvée');
    }

    // Vérification des règles de transition
    if (!isValidStatusTransition(currentDelivery.status, status)) {
      throw new Error(
        `Transition de statut non autorisée : impossible de passer de ${currentDelivery.status} à ${status}. ` +
        `Transitions autorisées depuis ${currentDelivery.status} : ${STATUS_TRANSITIONS[currentDelivery.status].join(', ')}`
      );
    }

    // Fusion des champs à mettre à jour dans une seule requête
    const updateData = { status };
    if (status === 'PICKED_UP') {
      updateData.pickupTime = new Date();
    } else if (status === 'DELIVERED') {
      updateData.deliveryTime = new Date();
    }

    const delivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: updateData,
      include: {
        client: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        driver: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
      },
    });

    return delivery;
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    throw error;
  }
};

/**
 * Assigner un chauffeur à une livraison
 * @param {string} deliveryId - ID de la livraison
 * @param {string} driverId - ID du chauffeur
 * @returns {Promise<Object>} Livraison mise à jour
 */
const assignDriverToDelivery = async (deliveryId, driverId) => {
  try {
    // Vérification que le chauffeur existe et a le rôle DRIVER
    const driver = await prisma.user.findUnique({
      where: { id: driverId },
      include: { driverProfile: true },
    });

    if (!driver) {
      throw new Error('Chauffeur invalide : l\'utilisateur n\'existe pas');
    }

    if (driver.role !== 'DRIVER') {
      throw new Error('Chauffeur invalide : l\'utilisateur n\'est pas un chauffeur');
    }

    // Vérification que la livraison existe
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      select: { id: true, driverId: true, status: true, trackingNumber: true, clientId: true },
    });

    if (!delivery) {
      throw new Error('Livraison non trouvée');
    }

    // Empêcher l'assignation multiple d'un driver sur une même delivery
    if (delivery.driverId === driverId) {
      throw new Error('Chauffeur déjà assigné à cette livraison');
    }

    // Empêcher l'assignation si la livraison a déjà un chauffeur
    if (delivery.driverId) {
      throw new Error('Livraison déjà assignée');
    }

    // Empêcher l'assignation si la livraison est annulée ou livrée
    if (delivery.status === 'CANCELLED') {
      throw new Error('Impossible d\'assigner un chauffeur à une livraison annulée');
    }

    if (delivery.status === 'DELIVERED') {
      throw new Error('Impossible d\'assigner un chauffeur à une livraison déjà livrée');
    }

    // Mise à jour de la livraison
    const updatedDelivery = await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        driverId,
        status: 'ACCEPTED',
      },
      include: {
        client: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        driver: {
          select: {
            id: true,
            email: true,
            fullName: true,
            driverProfile: true,
          },
        },
      },
    });

    // Création d'une notification pour le client
    await prisma.notification.create({
      data: {
        title: 'Chauffeur assigné',
        message: `Votre livraison ${updatedDelivery.trackingNumber} a été assignée à ${driver.fullName}`,
        type: 'DELIVERY',
        userId: updatedDelivery.clientId,
        deliveryId,
      },
    });

    // Création d'une notification pour le chauffeur
    await prisma.notification.create({
      data: {
        title: 'Nouvelle livraison assignée',
        message: `Vous avez été assigné à la livraison ${updatedDelivery.trackingNumber}`,
        type: 'DELIVERY',
        userId: driverId,
        deliveryId,
      },
    });

    return updatedDelivery;
  } catch (error) {
    console.error('Erreur lors de l\'assignation du chauffeur:', error);
    throw error;
  }
};

/**
 * Annuler une livraison par le client
 * Vérifie que la livraison appartient au client et peut être annulée
 */
const cancelDelivery = async (deliveryId, userId) => {
  const delivery = await prisma.delivery.findUnique({
    where: { id: deliveryId },
    select: { id: true, clientId: true, status: true },
  });

  if (!delivery) {
    throw new Error('Livraison non trouvée');
  }

  if (delivery.clientId !== userId) {
    throw new Error('Non autorisé');
  }

  if (delivery.status !== 'PENDING' && delivery.status !== 'ACCEPTED') {
    throw new Error('Cette livraison ne peut plus être annulée');
  }

  const updatedDelivery = await prisma.delivery.update({
    where: { id: deliveryId },
    data: { status: 'CANCELLED' },
    include: {
      client: {
        select: {
          id: true,
          email: true,
          fullName: true,
        },
      },
    },
  });

  return updatedDelivery;
};

/**
 * Récupère les livraisons d'un client connecté
 */
const getClientDeliveries = async (clientId, page = 1, limit = 20) => {
  return getAllDeliveries({ clientId }, page, limit);
};

/**
 * Récupère l'historique des livraisons terminées ou annulées d'un client
 */
const getDeliveryHistory = async (clientId, page = 1, limit = 20) => {
  const safeLimit = Math.min(limit, 100);
  const skip = (page - 1) * safeLimit;

  const [deliveries, total] = await prisma.$transaction([
    prisma.delivery.findMany({
      where: {
        clientId,
        status: { in: ['DELIVERED', 'CANCELLED'] },
      },
      skip,
      take: safeLimit,
      include: {
        client: { select: { id: true, email: true, fullName: true } },
        driver: { select: { id: true, email: true, fullName: true, driverProfile: true } },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.delivery.count({
      where: { clientId, status: { in: ['DELIVERED', 'CANCELLED'] } },
    }),
  ]);

  return { deliveries, total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) };
};

/**
 * Mettre à jour les champs d'une livraison (rating, review, totalPrice, etc.)
 * @param {number} deliveryId
 * @param {Object} updateData
 */
const VALID_UPDATE_STATUSES = ['PENDING', 'ACCEPTED', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'];

const updateDelivery = async (deliveryId, updateData) => {
  const existing = await prisma.delivery.findUnique({ where: { id: deliveryId } });
  if (!existing) throw new Error('Livraison non trouvée');

  const allowed = {};
  if (updateData.rating != null) {
    const r = Number(updateData.rating);
    if (r < 1 || r > 5 || !Number.isInteger(r)) throw new Error('Note invalide (1-5)');
    allowed.rating = r;
  }
  if (updateData.review != null)     allowed.review     = String(updateData.review).substring(0, 1000);
  if (updateData.totalPrice != null) allowed.totalPrice = Number(updateData.totalPrice);
  if (updateData.categoryId != null) allowed.categoryId = Number(updateData.categoryId);
  if (updateData.notes != null)      allowed.notes      = String(updateData.notes);
  if (updateData.status != null) {
    if (!VALID_UPDATE_STATUSES.includes(updateData.status)) {
      throw new Error('Statut invalide');
    }
    allowed.status = updateData.status;
  }

  const updated = await prisma.delivery.update({
    where: { id: deliveryId },
    data: allowed,
    include: {
      client:   { select: { id: true, email: true, fullName: true } },
      driver:   { select: { id: true, email: true, fullName: true } },
      category: { select: { id: true, name: true, displayName: true } },
    },
  });
  return updated;
};

module.exports = {
  createDelivery,
  getAllDeliveries,
  getDeliveryById,
  updateDelivery,
  updateDeliveryStatus,
  assignDriverToDelivery,
  cancelDelivery,
  getClientDeliveries,
  getDeliveryHistory,
};
