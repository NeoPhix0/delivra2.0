/**
 * navigation.js — Source de vérité unique pour toute la navigation Delivra.
 *
 * Ce fichier est importé par :
 *   - DashboardSidebar  (items sidebar)
 *   - DashboardShell    (breadcrumbs + document.title + back button)
 *   - SiteHeader        (navigation rôle public)
 *   - BottomNav         (navigation mobile)
 *
 * Règles :
 *   - Les items avec `contextual: true` N'APPARAISSENT PAS dans la sidebar
 *     mais SONT dans ROUTE_META pour les breadcrumbs / document.title.
 *   - La sidebar affiche uniquement les items non-contextuels.
 */

import {
  FaTachometerAlt, FaUsers, FaBox, FaTags, FaNewspaper, FaCog,
  FaMapMarkerAlt, FaMoneyBillWave, FaChartBar, FaUser,
  FaPlus, FaClipboardList, FaBell,
  FaIdCard,
} from 'react-icons/fa';

/* ====================================================================
   SIDEBAR — Items par rôle (n'apparaissent que dans la sidebar)
   ==================================================================== */

export const NAV = {
  admin: [
    { label: 'Tableau de bord', icon: FaTachometerAlt, path: '/admin/dashboard' },
    { label: 'Utilisateurs',   icon: FaUsers,         path: '/admin/users' },
    { label: 'Commandes',      icon: FaBox,           path: '/admin/orders' },
    { label: 'Catégories',     icon: FaTags,          path: '/admin/categories' },
    { label: 'Blog',           icon: FaNewspaper,     path: '/admin/blog' },
    { label: 'Paramètres',     icon: FaCog,           path: '/admin/settings' },
  ],
  driver: [
    { label: 'Tableau de bord', icon: FaTachometerAlt,  path: '/driver/dashboard' },
    { label: 'Demandes',        icon: FaMapMarkerAlt,   path: '/driver/requests', badgeKey: 'requests' },
    { label: 'Mes gains',       icon: FaMoneyBillWave,  path: '/driver/earnings' },
    { label: 'Statistiques',    icon: FaChartBar,       path: '/driver/stats' },
    { label: 'Mon profil',      icon: FaIdCard,         path: '/driver/profile' },
  ],
  client: [
    { label: 'Tableau de bord',   icon: FaTachometerAlt,  path: '/client/dashboard' },
    { label: 'Créer une livraison', icon: FaPlus,          path: '/client/create-delivery' },
    { label: 'Mes commandes',     icon: FaClipboardList,  path: '/client/my-orders', badgeKey: 'orders' },
    { label: 'Notifications',     icon: FaBell,           path: '/client/notifications', badgeKey: 'notifications' },
    { label: 'Mon profil',        icon: FaUser,           path: '/client/profile' },
  ],
};

/* ====================================================================
   ROUTE META — Toutes les routes (sidebar + contextuelles)
   Utilisé pour les breadcrumbs, le document.title et le back button.
   ==================================================================== */

export const ROUTE_META = [
  // ── ADMIN ──────────────────────────────────────────────────────────
  { path: '/admin/dashboard',            title: 'Tableau de bord',     section: 'Admin' },
  { path: '/admin/users',                title: 'Utilisateurs',        section: 'Admin' },
  { path: '/admin/orders',               title: 'Commandes',           section: 'Admin' },
  { path: '/admin/categories',           title: 'Catégories',          section: 'Admin' },
  { path: '/admin/blog',                 title: 'Blog',                section: 'Admin' },
  { path: '/admin/settings',             title: 'Paramètres',          section: 'Admin' },

  // ── DRIVER — Pages principales ─────────────────────────────────────
  { path: '/driver/dashboard',           title: 'Tableau de bord',     section: 'Livreur' },
  { path: '/driver/requests',            title: 'Demandes',            section: 'Livreur' },
  { path: '/driver/earnings',            title: 'Mes gains',           section: 'Livreur' },
  { path: '/driver/stats',               title: 'Statistiques',        section: 'Livreur' },
  { path: '/driver/profile',             title: 'Mon profil',          section: 'Livreur' },

  // ── DRIVER — Pages contextuelles ───────────────────────────────────
  {
    path: '/driver/active-delivery',
    title: 'Livraison active',
    section: 'Livreur',
    contextual: true,
    parentPath: '/driver/requests',
    parentTitle: 'Demandes',
  },

  // ── CLIENT — Pages principales ─────────────────────────────────────
  { path: '/client/dashboard',           title: 'Tableau de bord',     section: 'Client' },
  { path: '/client/create-delivery',     title: 'Créer une livraison', section: 'Client' },
  { path: '/client/my-orders',           title: 'Mes commandes',       section: 'Client' },
  { path: '/client/notifications',       title: 'Notifications',       section: 'Client' },
  { path: '/client/profile',             title: 'Mon profil',          section: 'Client' },

  // ── CLIENT — Pages contextuelles ───────────────────────────────────
  {
    path: '/client/tracking',
    title: 'Suivi de livraison',
    section: 'Client',
    contextual: true,
    parentPath: '/client/my-orders',
    parentTitle: 'Mes commandes',
  },
  {
    path: '/client/rating',
    title: 'Évaluation',
    section: 'Client',
    contextual: true,
    parentPath: '/client/my-orders',
    parentTitle: 'Mes commandes',
  },
  {
    path: '/client/order-confirmation',
    title: 'Confirmation de commande',
    section: 'Client',
    contextual: true,
    parentPath: '/client/my-orders',
    parentTitle: 'Mes commandes',
  },
  {
    path: '/client/drivers',
    title: 'Chauffeurs disponibles',
    section: 'Client',
    contextual: true,
    parentPath: '/client/dashboard',
    parentTitle: 'Tableau de bord',
  },
  {
    path: '/client/driver-profile',
    title: 'Profil du chauffeur',
    section: 'Client',
    contextual: true,
    parentPath: '/client/drivers',
    parentTitle: 'Chauffeurs disponibles',
  },
];

/* ====================================================================
   CONSTANTES UTILITAIRES
   ==================================================================== */

export const ROLE_HOME = {
  admin: '/admin/dashboard',
  driver: '/driver/dashboard',
  client: '/client/dashboard',
};

export const ROLE_LABEL = {
  admin: 'Administrateur',
  driver: 'Livreur',
  client: 'Client',
};

/* ====================================================================
   HELPERS
   ==================================================================== */

/**
 * Résout le ROUTE_META pour un chemin donné.
 * Match exact d'abord, puis par préfixe (le plus long d'abord).
 */
export const resolveRouteMeta = (pathname) => {
  // Match exact
  const exact = ROUTE_META.find((m) => m.path === pathname);
  if (exact) return exact;

  // Match par préfixe (ex: /client/tracking/123 → /client/tracking)
  const partial = ROUTE_META
    .filter((m) => pathname.startsWith(m.path + '/'))
    .sort((a, b) => b.path.length - a.path.length)[0];

  return partial || null;
};

/**
 * Construit le fil d'Ariane (breadcrumbs) pour un chemin donné.
 *
 * Exemple pour /client/tracking/123 :
 *   [{ label: 'Dashboard', path: '/client/dashboard' },
 *    { label: 'Mes commandes', path: '/client/my-orders' },
 *    { label: 'Suivi de livraison' }]
 */
export const buildBreadcrumbs = (pathname, role) => {
  const meta = resolveRouteMeta(pathname);
  const homePath = ROLE_HOME[role] || '/welcome';
  const crumbs = [{ label: 'Dashboard', path: homePath }];

  if (meta) {
    // Ajouter le parent si défini
    if (meta.parentPath && meta.parentTitle) {
      // Éviter le doublon si le parent est déjà le home
      if (meta.parentPath !== homePath) {
        crumbs.push({ label: meta.parentTitle, path: meta.parentPath });
      }
    }
    // Page actuelle (sans lien cliquable)
    crumbs.push({ label: meta.title });
  }

  return crumbs;
};

/**
 * Détermine le back fallback pour une page contextuelle.
 * Retourne le parentPath défini dans ROUTE_META, ou null.
 */
export const getContextualBackPath = (pathname) => {
  const meta = resolveRouteMeta(pathname);
  return meta?.parentPath || null;
};