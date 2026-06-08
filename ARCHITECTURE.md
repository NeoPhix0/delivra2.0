# Architecture API Delivra

## Vue d'ensemble

Delivra utilise une **architecture API centralisée** avec un paquet partagé (`delivra-shared`) qui peut être utilisé par :
- **delivra-web** - Application web React
- **delivra-mobile** - Application mobile React Native (à venir)
- **Tout autre client** - CLI, bot, intégrations

## Structure du projet

```
delivra/
├── delivra-api/           # Backend Node.js/Express
│   ├── src/
│   │   ├── routes/        # Routes API
│   │   ├── controllers/   # Logique métier
│   │   ├── models/        # Modèles de données
│   │   ├── services/      # Services métier
│   │   ├── middleware/    # Middlewares
│   │   └── config/        # Configuration
│   └── package.json
│
├── delivra-shared/        # Paquet API partagé 🎯
│   ├── src/
│   │   ├── api/           # Instance axios + adapters de stockage
│   │   ├── services/      # Services pour chaque domaine
│   │   └── utils/         # Utilitaires
│   └── package.json
│
└── delivra-web/           # App web React
    ├── src/
    │   ├── services/
    │   │   └── api.js     # Initialise delivra-shared
    │   └── ...
    └── package.json
```

## Flux de communication

```
┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│ delivra-web  │          │delivra-mobile│          │   Autre CLI  │
└──────┬───────┘          └──────┬───────┘          └──────┬───────┘
       │                         │                         │
       └─────────────────────────┼─────────────────────────┘
                                 │
                    ┌────────────▼───────────┐
                    │  delivra-shared 📦    │
                    │                        │
                    │ • authService          │
                    │ • deliveryService      │
                    │ • driverService        │
                    │ • ...autres services   │
                    │                        │
                    │ • WebStorageAdapter    │
                    │ • ReactNativeAdapter   │
                    │ • Utilitaires          │
                    └────────────┬───────────┘
                                 │
                    ┌────────────▼───────────┐
                    │  axios + Intercepteurs│
                    │  (JWT, Errors 401)     │
                    └────────────┬───────────┘
                                 │
                    ┌────────────▼───────────┐
                    │  delivra-api (port 3000)
                    │  Node.js/Express       │
                    └────────────────────────┘
```

## Services disponibles

### 1. authService
```javascript
import { authService } from 'delivra-shared';

await authService.login(credentials);
await authService.register(userData);
await authService.logout();
await authService.getCurrentUser();
```

### 2. deliveryService
```javascript
import { deliveryService } from 'delivra-shared';

await deliveryService.getMyDeliveries();
await deliveryService.createDelivery(data);
await deliveryService.updateDelivery(id, data);
```

### 3. driverService
```javascript
import { driverService } from 'delivra-shared';

await driverService.getProfile();
await driverService.updateLocation(lat, lng);
await driverService.acceptDelivery(deliveryId);
```

... et ainsi de suite pour les autres services.

## Intégration dans delivra-web

### Installation

```bash
cd delivra-web
npm install ../delivra-shared
```

### Utilisation

Le fichier [src/services/api.js](../delivra-web/src/services/api.js) initialise tous les services :

```javascript
import {
  authService,
  deliveryService,
  driverService,
  // ... autres services
} from 'delivra-shared';
```

Chaque composant peut maintenant utiliser les services :

```javascript
// Avant (local)
import api from './services/api';
api.get('/deliveries/my');

// Après (partagé)
import { deliveryService } from './services/api';
deliveryService.getMyDeliveries();
```

## Intégration dans React Native

### Installation

```bash
npm install ../delivra-shared @react-native-async-storage/async-storage
```

### Setup initial

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createDelivraApi,
  ReactNativeStorageAdapter,
} from 'delivra-shared';
import { Platform } from 'react-native';

// Configuration
const storageAdapter = new ReactNativeStorageAdapter(AsyncStorage);
const API_URL = Platform.select({
  ios: 'http://localhost:3000/api',
  android: 'http://YOUR_LOCAL_IP:3000/api', // Remplacer par l'IP de votre machine
});

const delivraApi = createDelivraApi(
  API_URL,
  storageAdapter,
  () => {
    // Redirection à l'écran de login en cas de token expiré
    navigation.navigate('Login');
  }
);

export const authService = delivraApi.auth;
export const deliveryService = delivraApi.delivery;
// ... autres services
```

### Utilisation en React Native

```javascript
import { authService } from './api';

const handleLogin = async (email, password) => {
  try {
    const response = await authService.login({ email, password });
    // Token est sauvegardé automatiquement
    navigation.navigate('Home');
  } catch (error) {
    Alert.alert('Erreur', error.response?.data?.message || 'Login échoué');
  }
};
```

## Adapters de stockage

### WebStorageAdapter (React)
Utilise `localStorage` du navigateur pour stocker les données.

```javascript
import { WebStorageAdapter } from 'delivra-shared';

const adapter = new WebStorageAdapter();
await adapter.setToken(token);
const token = await adapter.getToken();
```

### ReactNativeStorageAdapter (React Native)
Utilise `AsyncStorage` pour stocker les données.

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactNativeStorageAdapter } from 'delivra-shared';

const adapter = new ReactNativeStorageAdapter(AsyncStorage);
await adapter.setToken(token);
const token = await adapter.getToken();
```

## Gestion des erreurs

Les erreurs API sont automatiquement normalisées par `handleApiError()` :

```javascript
import { apiHelpers } from 'delivra-shared';

try {
  await deliveryService.createDelivery(data);
} catch (error) {
  const { message, code, status } = apiHelpers.handleApiError(error);
  // Handle error uniformly
}
```

## Intercepteurs

### Request Interceptor
- Ajoute le token JWT dans le header `Authorization`

### Response Interceptor
- Gère les erreurs 401 (token expiré)
- Appelle la callback `onUnauthorized`
- Retourne `response.data` au lieu de `response`

## Variables d'environnement

### delivra-web

```bash
REACT_APP_API_URL=http://localhost:3000/api
```

### delivra-mobile

```bash
# .env ou dans le code
API_URL=http://YOUR_IP:3000/api  # Changer pour l'IP de votre machine en développement
```

## Développement

### Ajouter un nouveau service

1. Créer un fichier dans `delivra-shared/src/services/`
2. Exporter la fonction `create*Service`
3. Ajouter l'import dans `src/index.js`
4. Ajouter la factory dans `createDelivraApi`

### Ajouter une nouvelle méthode

```javascript
// delivra-shared/src/services/deliveryService.js
export const createDeliveryService = (api) => ({
  // ... méthodes existantes
  
  async newMethod(params) {
    return api.get('/endpoint', { params });
  },
});
```

## Avantages

✅ **Single Source of Truth** - Une seule implémentation API
✅ **Code Reusable** - Partage entre web et mobile
✅ **Typesafe** - JSDoc pour l'autocomplétion
✅ **Easy Maintenance** - Modifications centralisées
✅ **Tested** - Logique testée une seule fois
✅ **Flexible** - Adapters pour différentes plateformes

## Prochaines étapes

- [ ] Ajouter les types TypeScript (optionnel)
- [ ] Ajouter les tests unitaires
- [ ] Créer l'app mobile React Native
- [ ] Ajouter un cache de requêtes (optional)
- [ ] Ajouter les websockets pour Socket.io
