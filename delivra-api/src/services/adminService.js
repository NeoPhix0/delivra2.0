/**
 * Service Admin
 * Logique métier pour la gestion administrateur
 */

const { prisma } = require('../config/prisma');

/**
 * Récupère les données du tableau de bord admin
 */
const getDashboard = async () => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [
    totalUsers,
    totalDrivers,
    totalDeliveries,
    totalRevenueAgg,
    pendingDeliveries,
    activeDeliveries,
    completedToday,
    recentOrders,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { role: 'DRIVER', isActive: true } }),
    prisma.delivery.count(),
    prisma.delivery.aggregate({
      where: { status: 'DELIVERED' },
      _sum: { totalPrice: true },
    }),
    prisma.delivery.count({ where: { status: 'PENDING' } }),
    prisma.delivery.count({
      where: { status: { in: ['ACCEPTED', 'PICKED_UP', 'ON_THE_WAY'] } },
    }),
    prisma.delivery.count({
      where: { status: 'DELIVERED', updatedAt: { gte: startOfToday } },
    }),
    prisma.delivery.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        trackingNumber: true,
        status: true,
        totalPrice: true,
        createdAt: true,
        client: { select: { id: true, fullName: true } },
        driver: { select: { id: true, fullName: true } },
      },
    }),
    prisma.user.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
        isBlocked: true,
      },
    }),
  ]);

  return {
    total_users: totalUsers,
    total_drivers: totalDrivers,
    total_deliveries: totalDeliveries,
    total_revenue: totalRevenueAgg._sum.totalPrice || 0,
    pending_deliveries: pendingDeliveries,
    active_deliveries: activeDeliveries,
    completed_today: completedToday,
    recent_orders: recentOrders,
    recent_users: recentUsers,
  };
};

/**
 * Récupère la liste des utilisateurs avec pagination
 */
const getUsers = async (options = {}) => {
  const { role, page = 1, limit = 20 } = options;
  const safeLimit = Math.min(limit, 100);
  const skip = (page - 1) * safeLimit;

  const where = {};
  if (role) where.role = role;

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip,
      take: safeLimit,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatar: true,
        isActive: true,
        isBlocked: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
        driverProfile: {
          select: {
            isOnline: true,
            isAvailable: true,
            rating: true,
            totalDeliveries: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

/**
 * Bloquer un utilisateur
 */
const blockUser = async (userId) => {
  const id = parseInt(userId, 10);

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  await prisma.user.update({
    where: { id },
    data: { isBlocked: true },
  });
};

/**
 * Débloquer un utilisateur
 */
const unblockUser = async (userId) => {
  const id = parseInt(userId, 10);

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  await prisma.user.update({
    where: { id },
    data: { isBlocked: false },
  });
};

/**
 * Supprimer définitivement un utilisateur
 */
const deleteUser = async (userId) => {
  const id = parseInt(userId, 10);

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new Error('Utilisateur non trouvé');
  }

  await prisma.user.delete({ where: { id } });
};

/**
 * Récupère les commandes avec pagination
 */
const getOrders = async (options = {}) => {
  const { status, page = 1, limit = 20 } = options;
  const safeLimit = Math.min(limit, 100);
  const skip = (page - 1) * safeLimit;

  const where = {};
  if (status) where.status = status;

  const [orders, total] = await prisma.$transaction([
    prisma.delivery.findMany({
      where,
      skip,
      take: safeLimit,
      include: {
        client: { select: { id: true, fullName: true, phone: true } },
        driver: { select: { id: true, fullName: true, phone: true } },
        category: { select: { id: true, name: true, displayName: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.delivery.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      page,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

/**
 * Mettre à jour le statut d'une commande
 */
const updateOrderStatus = async (orderId, status) => {
  const id = parseInt(orderId, 10);

  const delivery = await prisma.delivery.findUnique({ where: { id } });
  if (!delivery) {
    throw new Error('Commande non trouvée');
  }

  const validStatuses = ['PENDING', 'ACCEPTED', 'PICKED_UP', 'ON_THE_WAY', 'DELIVERED', 'CANCELLED'];
  if (!validStatuses.includes(status)) {
    throw new Error('Statut invalide');
  }

  const updated = await prisma.delivery.update({
    where: { id },
    data: { status },
    include: {
      client: { select: { id: true, fullName: true, phone: true } },
      driver: { select: { id: true, fullName: true } },
      category: { select: { id: true, name: true, displayName: true } },
    },
  });

  return updated;
};

/**
 * Récupère les transactions (livraisons livrées avec prix)
 */
const getTransactions = async (options = {}) => {
  const { page = 1, limit = 20 } = options;
  const safeLimit = Math.min(limit, 100);
  const skip = (page - 1) * safeLimit;

  const [transactions, total] = await prisma.$transaction([
    prisma.delivery.findMany({
      where: { status: 'DELIVERED', totalPrice: { not: null } },
      skip,
      take: safeLimit,
      select: {
        id: true,
        trackingNumber: true,
        totalPrice: true,
        deliveryTime: true,
        updatedAt: true,
        client: { select: { id: true, fullName: true } },
        driver: { select: { id: true, fullName: true } },
      },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.delivery.count({ where: { status: 'DELIVERED', totalPrice: { not: null } } }),
  ]);

  const totalRevenue = await prisma.delivery.aggregate({
    where: { status: 'DELIVERED' },
    _sum: { totalPrice: true },
  });

  return {
    transactions,
    pagination: { page, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) },
    totalRevenue: totalRevenue._sum.totalPrice || 0,
  };
};

/**
 * Récupère les statistiques système
 */
const getSystemStats = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalUsers,
    activeUsers,
    totalDrivers,
    onlineDrivers,
    totalDeliveries,
    deliveredThisMonth,
    pendingDeliveries,
    cancelledDeliveries,
    revenueAgg,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({ where: { role: 'DRIVER' } }),
    prisma.driverProfile.count({ where: { isOnline: true } }),
    prisma.delivery.count(),
    prisma.delivery.count({ where: { status: 'DELIVERED', updatedAt: { gte: startOfMonth } } }),
    prisma.delivery.count({ where: { status: 'PENDING' } }),
    prisma.delivery.count({ where: { status: 'CANCELLED' } }),
    prisma.delivery.aggregate({ where: { status: 'DELIVERED' }, _sum: { totalPrice: true } }),
  ]);

  return {
    users: { total: totalUsers, active: activeUsers },
    drivers: { total: totalDrivers, online: onlineDrivers },
    deliveries: {
      total: totalDeliveries,
      delivered_this_month: deliveredThisMonth,
      pending: pendingDeliveries,
      cancelled: cancelledDeliveries,
    },
    revenue: revenueAgg._sum.totalPrice || 0,
  };
};

module.exports = {
  getDashboard,
  getUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getOrders,
  updateOrderStatus,
  getTransactions,
  getSystemStats,
};