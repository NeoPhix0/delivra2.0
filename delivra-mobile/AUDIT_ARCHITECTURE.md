# 📁 Architecture des fichiers — delivra-mobile

**Date** : 07/06/2026  
**Commit** : `d33c5aa`  
**Framework** : Expo SDK 54 + Expo Router v6  
**Total fichiers** : 120+  

---

## Arborescence complète

```
delivra-mobile/
│
├── .env                                    # Variables d'environnement (API_URL)
├── .env.example                            # Template variables d'environnement
├── .gitignore
├── API_SETUP.md                            # Documentation setup API
├── app.json                                # Configuration Expo (plugins, permissions, experiments)
├── eslint.config.js                        # ESLint flat config
├── metro.config.js                         # Configuration Metro bundler
├── package.json                            # Dépendances et scripts
├── package-lock.json
├── README.md
├── tsconfig.json                           # Configuration TypeScript (strict: false ⚠️)
│
├── app/                                    # 📱 CODE PRINCIPAL (Expo Router file-system routing)
│   ├── _layout.tsx                         # Root Layout : ThemeProvider → AuthProvider → Stack
│   ├── modal.tsx                           # ⚠️ Orphelin
│   ├── splash.tsx                          # ⚠️ Orphelin
│   │
│   ├── (auth)/                             # 🔐 Flow d'authentification
│   │   ├── _layout.tsx                     # Layout auth group
│   │   ├── login.tsx                       # Écran login (463 lignes)
│   │   ├── register.tsx                    # Écran register (267 lignes)
│   │   └── welcome.tsx                     # Écran d'accueil
│   │
│   ├── (tabs)/                             # 📋 Navigation par onglets (client)
│   │   ├── _layout.tsx                     # Tabs layout (Home, Orders, Offers, Settings)
│   │   ├── index.tsx                       # Dashboard client (1036 lignes ⚠️)
│   │   ├── offers.tsx                      # Écran offres
│   │   ├── orders.tsx                      # Écran commandes
│   │   └── settings.tsx                    # Écran paramètres (540 lignes ⚠️)
│   │
│   ├── admin/                              # 👑 Dashboard admin
│   │   ├── _layout.tsx                     # Layout admin
│   │   ├── index.tsx                       # Dashboard admin (498 lignes)
│   │   ├── categories.tsx                  # Gestion catégories
│   │   ├── orders.tsx                      # Gestion commandes
│   │   └── settings.tsx                    # Paramètres admin
│   │
│   ├── admin-screens/                      # 👑 Sous-écrans admin
│   │   ├── drivers.tsx                     # Gestion chauffeurs
│   │   ├── notifications.tsx               # Notifications admin
│   │   ├── profile.tsx                     # Profil admin
│   │   └── users.tsx                       # Gestion utilisateurs
│   │
│   ├── client/                             # 📦 Écrans client
│   │   ├── create-delivery.tsx             # Création livraison
│   │   ├── driver-profile.tsx              # Profil chauffeur
│   │   ├── drivers-list.tsx                # Liste chauffeurs
│   │   ├── my-orders.tsx                   # Mes commandes
│   │   ├── order-confirmation.tsx          # Confirmation commande
│   │   ├── order-tracking.tsx              # Suivi commande
│   │   ├── rating.tsx                      # Notation
│   │   └── create-delivery/               # Wizard création livraison
│   │       ├── step1-category.tsx          # Étape 1 : catégorie
│   │       └── step2-details.tsx           # Étape 2 : détails
│   │
│   ├── client-screens/                     # 📦 Sous-écrans client
│   │   ├── notifications.tsx               # Notifications client
│   │   └── profile.tsx                     # Profil client
│   │
│   ├── driver/                             # 🚚 Dashboard chauffeur
│   │   ├── _layout.tsx                     # Layout chauffeur
│   │   ├── index.tsx                       # Dashboard chauffeur (644 lignes ⚠️)
│   │   ├── incoming-requests.tsx           # Demandes entrantes
│   │   ├── profile.tsx                     # Profil chauffeur
│   │   └── settings.tsx                    # Paramètres chauffeur
│   │
│   ├── driver-screens/                     # 🚚 Sous-écrans chauffeur (12 fichiers)
│   │   ├── active-delivery.tsx             # Livraison active
│   │   ├── available-deliveries.tsx        # Livraisons disponibles
│   │   ├── contact-support.tsx             # Support
│   │   ├── delivery-history.tsx            # Historique
│   │   ├── earnings.tsx                    # Gains
│   │   ├── help-center.tsx                 # Aide
│   │   ├── notifications.tsx               # Notifications
│   │   ├── order-details.tsx               # Détails commande
│   │   ├── privacy.tsx                     # Confidentialité
│   │   ├── ratings-reviews.tsx             # Avis
│   │   ├── terms.tsx                       # CGU
│   │   └── withdraw-earnings.tsx           # Retrait gains
│   │
│   ├── onboarding/                         # 🚀 Onboarding
│   │   └── index.tsx                       # Écran onboarding
│   │
│   ├── components/                         # 🧩 Composants partagés (5 seulement)
│   │   ├── AnimatedCard.tsx                # Carte animée
│   │   ├── AuthGuard.tsx                   # Garde d'authentification + rôle
│   │   ├── GradientButton.tsx              # Bouton dégradé
│   │   ├── LoadingSpinner.tsx              # Spinner de chargement
│   │   └── NotificationIcon.tsx            # Icône notification
│   │
│   ├── constants/                          # 📐 Constantes
│   │   ├── colors.ts                       # Palette de couleurs (jamais importée ⚠️)
│   │   └── index.ts                        # Barrel export
│   │
│   ├── context/                            # 🗃️ State management (React Context)
│   │   ├── AuthContext.tsx                  # Contexte auth (mock ⚠️)
│   │   └── ThemeContext.tsx                 # Contexte thème dark/light
│   │
│   ├── i18n/                               # 🌍 Internationalisation
│   │   ├── ar.json                         # Traductions arabes
│   │   ├── en.json                         # Traductions anglaises
│   │   ├── fr.json                         # Traductions françaises
│   │   ├── index.ts                        # Config i18next
│   │   └── languages.ts                    # Liste des langues
│   │
│   └── services/                           # 🔌 Services (100% mock ⚠️)
│       ├── api.ts                          # Services mock (delivery, driver, admin, etc.)
│       ├── reactNativeStorageAdapter.ts    # Wrapper AsyncStorage
│       └── unifiedAuthService.ts           # Auth service mock
│
├── src/                                    # 🏗️ Architecture feature-based (VIDE ⚠️)
│   ├── config/                             # Vide
│   └── features/
│       ├── admin/
│       │   ├── components/                 # Vide
│       │   ├── hooks/                      # Vide
│       │   ├── screens/                    # Vide
│       │   ├── services/                   # Vide
│       │   ├── store/                      # Vide
│       │   └── types/                      # Vide
│       ├── auth/
│       │   ├── components/                 # Vide
│       │   ├── hooks/                      # Vide
│       │   ├── screens/                    # Vide
│       │   ├── services/                   # Vide
│       │   ├── store/                      # Vide
│       │   └── types/                      # Vide
│       ├── client/
│       │   ├── components/                 # Vide
│       │   ├── hooks/                      # Vide
│       │   ├── screens/                    # Vide
│       │   ├── services/                   # Vide
│       │   ├── store/                      # Vide
│       │   └── types/                      # Vide
│       ├── delivery/
│       │   ├── components/                 # Vide
│       │   ├── hooks/                      # Vide
│       │   ├── screens/                    # Vide
│       │   ├── services/                   # Vide
│       │   ├── store/                      # Vide
│       │   └── types/                      # Vide
│       ├── driver/
│       │   ├── components/                 # Vide
│       │   ├── hooks/                      # Vide
│       │   ├── screens/                    # Vide
│       │   ├── services/                   # Vide
│       │   ├── store/                      # Vide
│       │   └── types/                      # Vide
│       ├── settings/
│       │   ├── components/                 # Vide
│       │   ├── hooks/                      # Vide
│       │   ├── screens/                    # Vide
│       │   ├── services/                   # Vide
│       │   ├── store/                      # Vide
│       │   └── types/                      # Vide
│       └── shared/
│           ├── components/                 # Vide
│           ├── hooks/                      # Vide
│           ├── services/                   # Vide
│           ├── store/                      # Vide
│           ├── types/                      # Vide
│           └── utils/                      # Vide
│
├── components/                             # 🧩 Composants boilerplate Expo (probablement inutilisés)
│   ├── external-link.tsx
│   ├── haptic-tab.tsx
│   ├── hello-wave.tsx
│   ├── parallax-scroll-view.tsx
│   ├── themed-text.tsx
│   ├── themed-view.tsx
│   └── ui/
│       ├── collapsible.tsx
│       ├── icon-symbol.ios.tsx
│       └── icon-symbol.tsx
│
├── config/                                 # ⚙️ Configuration additionnelle
│   └── apiConfig.js
│
├── constants/                              # 📐 Constantes additionnelles
│   └── theme.ts
│
├── hooks/                                  # 🪝 Hooks additionnels
│   ├── use-color-scheme.ts
│   ├── use-color-scheme.web.ts
│   └── use-theme-color.ts
│
├── services/                               # 🔌 DOUBLON de app/services/ ⚠️
│   └── api.ts
│
├── scripts/                                # 📜 Scripts
│   └── reset-project.js
│
└── assets/                                 # 🎨 Ressources statiques
    └── images/
        ├── android-icon-background.png
        ├── android-icon-foreground.png
        ├── android-icon-monochrome.png
        ├── favicon.png
        ├── icon.png
        ├── logo.jpg
        ├── partial-react-logo.png
        ├── photo3.jpg
        ├── react-logo.png
        ├── react-logo@2x.png
        ├── react-logo@3x.png
        ├── splash-bg.jpg
        ├── splash-icon.png
        └── splash.png
```

---

## 📊 Statistiques

| Métrique | Valeur |
|---|---|
| Total dossiers | ~80 |
| Total fichiers | ~120 |
| Fichiers TypeScript/TSX | ~70 |
| Écrans principaux | 40+ |
| Composants partagés | 5 (dans `app/components/`) |
| Services | 12 (tous mock) |
| Contextes React | 2 (Auth, Theme) |
| Langues i18n | 3 (ar, en, fr) |
| Fichiers vides (src/) | ~40 dossiers |

---

## 🔴 Anomalies détectées dans la structure

| Anomalie | Emplacement | Sévérité |
|---|---|---|
| `src/` entièrement vide (40+ dossiers) | `src/features/*` | 🔴 Critique |
| `services/api.ts` en doublon | `services/` et `app/services/` | 🔴 Critique |
| Composants boilerplate Expo inutilisés | `components/` (racine) | 🟠 Majeur |
| `hooks/` racine inutilisé | `hooks/use-color-scheme.ts` etc. | 🟠 Majeur |
| `constants/` racine inutilisé | `constants/theme.ts` | 🟠 Majeur |
| Fichiers orphelins | `app/splash.tsx`, `app/modal.tsx` | 🟡 Mineur |

---

## 🏷️ Convention de nommage

| Pattern | Usage |
|---|---|
| `(group)/` | Groupes Expo Router (pas dans l'URL) |
| `_layout.tsx` | Layout de groupe |
| `kebab-case.tsx` | Écrans et fichiers |
| `PascalCase.tsx` | Composants |
| `camelCase.ts` | Services, utilitaires, configs |
| `*-screens/` | Sous-écrans par rôle (admin-screens, driver-screens, client-screens) |

---

## 🔗 Graphe de dépendances principal

```
app/_layout.tsx
  ├── app/context/ThemeContext.tsx
  ├── app/context/AuthContext.tsx
  │     ├── app/services/unifiedAuthService.ts
  │     └── app/services/reactNativeStorageAdapter.ts (AsyncStorage)
  └── app/i18n/index.ts
        ├── i18next
        ├── react-i18next
        └── app/i18n/{ar,en,fr}.json

app/(tabs)/index.tsx
  ├── app/services/api.ts (deliveryService mock)
  ├── app/context/AuthContext.tsx
  └── app/components/AuthGuard.tsx

app/(auth)/login.tsx
  └── app/context/AuthContext.tsx

app/driver/index.tsx
  └── app/context/ThemeContext.tsx

app/admin/index.tsx
  └── (aucune dépendance externe - données hardcodées)
```

---

> **Légende** : ⚠️ = Problème détecté | 🔴 = Critique | 🟠 = Majeur | 🟡 = Mineur