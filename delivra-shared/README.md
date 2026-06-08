# Delivra Shared

Paquet API partagé pour les applications **Delivra Web** et **Delivra Mobile (React Native)**.

## Installation

```bash
npm install ../delivra-shared
```

## Utilisation

### Web (React)

```javascript
import { createDelivraApi, WebStorageAdapter } from 'delivra-shared';

// Configuration
const storageAdapter = new WebStorageAdapter();
const delivraApi = createDelivraApi(
  process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  storageAdapter,
  () => {
    // Callback si token expiré
    window.location.href = '/login';
  }
);

// Utilisation
export const authService = delivraApi.auth;
export const deliveryService = delivraApi.delivery;
export const driverService = delivraApi.driver;
// ... etc
```

### React Native

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createDelivraApi, ReactNativeStorageAdapter } from 'delivra-shared';

// Configuration
const storageAdapter = new ReactNativeStorageAdapter(AsyncStorage);
const delivraApi = createDelivraApi(
  Platform.select({
    ios: 'http://localhost:3000/api',
    android: 'http://YOUR_IP:3000/api',
  }),
  storageAdapter,
  () => {
    // Callback si token expiré
    // Rediriger vers l'écran de login
  }
);

export const authService = delivraApi.auth;
export const deliveryService = delivraApi.delivery;
// ... etc
```

## Services disponibles

- **authService** - Authentification
- **deliveryService** - Gestion des livraisons
- **driverService** - Gestion des chauffeurs
- **categoryService** - Gestion des catégories
- **notificationService** - Notifications
- **userService** - Profil utilisateur
- **statsService** - Statistiques
- **serviceZoneService** - Zones de service
- **blogService** - Blog
- **geolocationService** - Géolocalisation
- **adminService** - Panneau admin

## Architecture

```
src/
├── api/
│   ├── baseApi.js          # Instance axios partagée
│   └── storage.js          # Adapters de stockage (web/mobile)
├── services/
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
│   └── apiHelpers.js       # Utilitaires
└── index.js                # Point d'entrée
```

## Avantages

✅ **Code partagé** - Une seule source de vérité pour les services API
✅ **Multiplateforme** - Fonctionne sur web et mobile
✅ **Type-safe** - JSDoc pour l'autocomplétion
✅ **Gestion des erreurs** - Intercepteurs pour JWT et erreurs 401
✅ **Stockage flexible** - Adapters pour localStorage et AsyncStorage
✅ **Facile à tester** - Services découplés et testables

## Développement

```bash
# Installation
npm install

# Tests
npm test
```

## License

MIT
