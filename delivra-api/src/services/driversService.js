/**
 * Service Drivers (public)
 * Endpoints consultables par les clients pour voir les chauffeurs disponibles
 */

const { prisma } = require('../config/prisma');

/**
 * Récupère les chauffeurs disponibles (en ligne + disponibles)
 */
const getAvailableDrivers = async (params = {}) => {
  const { vehicleType } = params;

  const where = {
    isOnline: true,
    isAvailable: true,
  };

  if (vehicleType) {
    where.vehicleType = vehicleType;
  }

  const drivers = await prisma.driverProfile.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
          avatar: true,
        },
      },
    },
  });

  return drivers;
};

/**
 * Récupère le profil d'un chauffeur par son userId
 */
const getDriverById = async (userId) => {
  const profile = await prisma.driverProfile.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
          avatar: true,
          createdAt: true,
        },
      },
    },
  });

  if (!profile) {
    throw new Error('Chauffeur non trouvé');
  }

  return profile;
};

module.exports = {
  getAvailableDrivers,
  getDriverById,
};
