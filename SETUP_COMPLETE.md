# 🚀 Delivra - Service API Partagé - Guide Complet

## Résumé de ce qui a été fait

### ✅ Étape 1 : Renommage
- `backend/` → `delivra-api/` ✨

### ✅ Étape 2 : Création du paquet `delivra-shared`

```
delivra-shared/
├── package.json
├── README.md
└── src/
    ├── api/
    │   ├── baseApi.js          # Instance axios avec intercepteurs
    │   └── storage.js          # Adapters pour localStorage et AsyncStorage
    ├── services/               # 11 services
    │   ├── authService.js
    │   ├── deliveryService.js
    │   ├── driverService.js
    │   ├── categoryService.js
    │   ├── notificationService.js
    │   ├── userService.js
    │   ├── statsService.js
    │   ├── serviceZoneService.js
    │   ├── blogService.js
    │   ├── geolocationService.js
    │   └── adminService.js
    ├── utils/
    │   └── apiHelpers.js       # Utilitaires (pagination, erreurs, etc)
    └── index.js                # Point d'entrée (factory)
```

### ✅ Étape 3 : Adaptation de `delivra-web`
- ✅ Ajout de la dépendance `delivra-shared`
- ✅ Remplacement du fichier [delivra-web/src/services/api.js](delivra-web/src/services/api.js)
- ✅ Installation de `npm install` - succès ✨
- ✅ Compilation `npm run build` - succès ✨

## Architecture finale

```
                   ┌─── delivra-api ────┐
                   │  (Node/Express)     │
                   │   :3000/api         │
                   └──────────┬──────────┘
                              ▲
                              │
                  ┌───────────┼───────────┐
                  │                       │
            ┌─────▼──────┐        ┌──────▼─────┐
            │ delivra-web │        │ delivra-   │
            │  (React)    │        │ mobile     │
            │  :5000      │        │ (React-    │
            │             │        │  Native)   │
            └─────┬──────┘        └──────┬─────┘
                  │                       │
                  └───────────┬───────────┘
                              │
                  ┌───────────▼────────────┐
                  │  delivra-shared 📦    │
                  │                        │
                  │ Services + Adapters    │
                  │ (npm)                  │
                  └────────────────────────┘
```

## Utilisation dans React

### Import des services

```javascript
// src/services/api.js (ou depuis n'importe quel composant)
import {
  authService,
  deliveryService,
  driverService,
  categoryService,
  notificationService,
  userService,
  statsService,
  serviceZoneService,
  blogService,
  geolocationService,
  adminService
} from 'delivra-shared';
```

### Exemples d'utilisation

```javascript
// Authentification
const response = await authService.login(credentials);
await authService.logout();

// Commandes
const deliveries = await deliveryService.getMyDeliveries();
await deliveryService.createDelivery(deliveryData);

// Chauffeurs
const profile = await driverService.getProfile();
await driverService.updateLocation(lat, lng);

// Catégories
const categories = await categoryService.getAllCategories();

// Notifications
const notifications = await notificationService.getUserNotifications();
await notificationService.markAllNotificationsAsRead();
```

## Préparer React Native

### 1. Installation

```bash
cd delivra-mobile
npm install ../delivra-shared @react-native-async-storage/async-storage
```

### 2. Setup dans App.js

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createDelivraApi, ReactNativeStorageAdapter } from 'delivra-shared';
import { Platform } from 'react-native';

// Configuration
const storageAdapter = new ReactNativeStorageAdapter(AsyncStorage);
const API_URL = Platform.select({
  ios: 'http://localhost:3000/api',
  android: 'http://192.168.X.X:3000/api', // Remplacer par votre IP
});

export const delivraApi = createDelivraApi(
  API_URL,
  storageAdapter,
  () => navigation.navigate('Login') // Callback 401
);

export const authService = delivraApi.auth;
export const deliveryService = delivraApi.delivery;
// ... autres services
```

### 3. Utilisation en React Native

```javascript
import { authService } from './api';
import { Alert } from 'react-native';

const handleLogin = async (email, password) => {
  try {
    const response = await authService.login({ email, password });
    // Token sauvegardé automatiquement
    navigation.navigate('Home');
  } catch (error) {
    Alert.alert('Erreur', error.response?.data?.message || 'Login échoué');
  }
};
```

## Avantages de cette architecture

| Aspect | Avant | Après |
|--------|-------|-------|
| **Code dupliqué** | ❌ Oui | ✅ Non |
| **Multiplateforme** | ❌ Non | ✅ Oui (Web + Mobile) |
| **Maintenance** | ❌ Difficile | ✅ Facile |
| **Cohérence API** | ❌ Risquée | ✅ Garantie |
| **Intégration JWT** | ❌ Répétée | ✅ Centralisée |
| **Gestion erreurs 401** | ❌ Répétée | ✅ Centralisée |
| **Tests** | ❌ Répétés | ✅ Une fois |

## Étapes suivantes

### 1. Tester delivra-web
```bash
cd delivra-web
npm start
```

### 2. Vérifier les imports
```bash
# Vérifier qu'aucun import ne pointe vers le ancien api.js
grep -r "from.*services/api" src/
```

### 3. Créer la React Native
```bash
npx create-expo-app delivra-mobile
cd delivra-mobile
npm install ../delivra-shared @react-native-async-storage/async-storage
```

### 4. Déployer le paquet (optionnel)
```bash
# Publier sur npm
cd delivra-shared
npm publish
```

## Structure de dossiers finale

```
delivra/
├── delivra-api/
│   ├── src/
│   ├── package.json
│   └── server.js
│
├── delivra-shared/  ⭐ NOUVEAU
│   ├── src/
│   ├── package.json
│   └── README.md
│
├── delivra-web/
│   ├── src/
│   │   └── services/
│   │       └── api.js (MODIFIÉ - utilise delivra-shared)
│   ├── package.json
│   └── build/ ✨
│
└── ARCHITECTURE.md  ⭐ NOUVEAU

```

## Questions fréquentes

### Q: Comment ajouter une nouvelle méthode API ?
**R:** Modifier le service concerné dans `delivra-shared/src/services/` et la modification s'appliquera automatiquement à web et mobile.

### Q: Comment gérer les tokens ?
**R:** Les tokens sont gérés automatiquement par les adapters. Aucune gestion manuelle nécessaire.

### Q: Comment utiliser socket.io ?
**R:** À implémenter dans chaque app (web et mobile) mais en utilisant la même instance API partagée pour les requêtes HTTP.

### Q: Comment déployer le paquet ?
**R:** Soit en tant que paquet npm privé, soit en tant que dépendance locale (`npm install ../delivra-shared`).

## Support et Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) - Documentation détaillée de l'architecture
- [delivra-shared/README.md](delivra-shared/README.md) - Documentation du paquet partagé

---

**Status: ✅ Prêt pour la production** 🎉
