# Architecture d'Authentification Unifiée - Delivra

**Date :** 4 Juin 2026  
**Objectif :** Architecture d'authentification unique et centralisée pour delivra-web et delivra-mobile

---

## 1. Vue d'ensemble

L'architecture d'authentification unifiée permet aux applications web et mobile de partager la même logique d'authentification avec des mocks basés sur les rôles.

**Composants principaux :**
- **AuthService unifié** : Service d'authentification partagé (mock avec rôles)
- **Storage Adapters** : Adapteurs pour localStorage (web) et AsyncStorage (mobile)
- **AuthContext** : Contexte React pour la gestion de l'état d'authentification
- **AuthGuard** : Composant de protection des routes basé sur les rôles
- **Redirection par rôle** : Navigation automatique selon le rôle de l'utilisateur

---

## 2. Mock d'Authentification par Email

### Emails de test disponibles

| Email | Rôle | Dashboard |
|-------|------|----------|
| `admin@delivra.com` | `admin` | `/admin/dashboard` |
| `driver@delivra.com` | `driver` | `/driver/dashboard` |
| `client@delivra.com` | `client` | `/client/dashboard` |

**Mot de passe :** `123456` (ignoré dans le mock, n'importe quel mot de passe fonctionne)

---

## 3. Structure Utilisateur Standardisée

```javascript
{
  id: string,
  email: string,
  full_name: string,
  role: "admin" | "driver" | "client",
  token: string
}
```

---

## 4. Fichiers Créés/Modifiés

### 4.1 Delivra-Shared

**Fichier :** `delivra-shared/src/services/authService.js`
- AuthService unifié avec mock par email
- Gestion des rôles (admin, driver, client)
- Méthodes : login, logout, getCurrentUser, getToken, getUserRole, register, etc.

### 4.2 Delivra-Web

**Fichiers créés :**
- `src/services/unifiedAuthService.js` - Copie locale du AuthService
- `src/services/webStorageAdapter.js` - Adapter localStorage
- `src/components/common/AuthGuard.js` - Guard de protection des routes

**Fichiers modifiés :**
- `src/context/AuthContext.js` - Utilise le AuthService unifié
- `src/pages/public/Login.js` - Redirection par rôle implémentée

### 4.3 Delivra-Mobile

**Fichiers créés :**
- `app/services/unifiedAuthService.ts` - Copie locale du AuthService (TypeScript)
- `app/services/reactNativeStorageAdapter.ts` - Adapter AsyncStorage
- `app/context/AuthContext.tsx` - Contexte d'authentification
- `app/components/AuthGuard.tsx` - Guard de protection des routes

**Fichiers modifiés :**
- `app/(auth)/login.tsx` - Redirection par rôle implémentée
- `app/i18n/index.ts` - Fix AsyncStorage pour le build

---

## 5. Flux d'Authentification

### 5.1 Web

```
1. User se connecte avec email/password
2. Login.js appelle login(email, password) via AuthContext
3. AuthService vérifie l'email dans MOCK_USERS
4. Token généré et stocké dans localStorage
5. User object stocké dans localStorage
6. AuthContext met à jour l'état
7. Redirection selon le rôle :
   - admin → /admin/dashboard
   - driver → /driver/dashboard
   - client → /client/dashboard
```

### 5.2 Mobile

```
1. User se connecte avec email/password
2. login.tsx appelle login(email, password) via AuthContext
3. AuthService vérifie l'email dans MOCK_USERS
4. Token généré et stocké dans AsyncStorage
5. User object stocké dans AsyncStorage
6. AuthContext met à jour l'état
7. Redirection selon le rôle :
   - admin → /admin
   - driver → /driver
   - client → /(tabs)
```

---

## 6. Protection des Routes

### 6.1 Web - AuthGuard

**Utilisation :**
```javascript
<AuthGuard requiredRole="admin">
  <AdminDashboard />
</AuthGuard>
```

**Comportement :**
- Vérifie si l'utilisateur est authentifié
- Vérifie si l'utilisateur a le rôle requis
- Redirige vers `/login` si non authentifié
- Redirige vers le dashboard approprié si rôle incorrect

### 6.2 Mobile - AuthGuard

**Utilisation :**
```typescript
<AuthGuard requiredRole="driver">
  <DriverDashboard />
</AuthGuard>
```

**Comportement :**
- Vérifie si l'utilisateur est authentifié
- Vérifie si l'utilisateur a le rôle requis
- Redirige vers `/(auth)/login` si non authentifié
- Redirige vers le dashboard approprié si rôle incorrect

---

## 7. API AuthService

### Méthodes disponibles

```javascript
// Authentification
login(email, password) → { token, user }
logout() → void
register(userData) → { token, user }

// État
isAuthenticated() → boolean
getCurrentUser() → user | null
getToken() → string | null
getUserRole() → string | null

// Utilitaires
forgotPassword(email) → { message }
resetPassword(token, password) → { message }
verifyEmail(token) → { message }
refreshToken() → { token }
```

---

## 8. Stockage de Session

### 8.1 Web (localStorage)

**Clés stockées :**
- `authToken` - Token d'authentification
- `userId` - ID de l'utilisateur
- `userRole` - Rôle de l'utilisateur
- `userName` - Nom complet de l'utilisateur
- `userEmail` - Email de l'utilisateur
- `isAuthenticated` - Flag d'authentification

### 8.2 Mobile (AsyncStorage)

**Clés stockées :**
- `authToken` - Token d'authentification
- `userId` - ID de l'utilisateur
- `userRole` - Rôle de l'utilisateur
- `userName` - Nom complet de l'utilisateur
- `userEmail` - Email de l'utilisateur
- `isAuthenticated` - Flag d'authentification

---

## 9. Tests de Build

### 9.1 Web Build

**Commande :** `npm run build`  
**Résultat :** ✅ SUCCÈS  
**Taille :** 244.72 kB (gzipped)

### 9.2 Mobile Build

**Commande :** `npx expo export`  
**Résultat :** ✅ SUCCÈS  
**Bundles générés :**
- iOS: 3.88 MB
- Android: 3.88 MB
- Web: 2.06 MB

---

## 10. Instructions d'Utilisation

### 10.1 Web

1. Lancer l'application : `npm start`
2. Se connecter avec un des emails de test
3. Redirection automatique vers le dashboard approprié

### 10.2 Mobile

1. Lancer l'application : `npm start`
2. Scanner le QR code avec Expo Go
3. Se connecter avec un des emails de test
4. Redirection automatique vers le dashboard approprié

---

## 11. Notes Importantes

1. **Copie locale** : En raison des restrictions d'importation de React (imports hors de src/ interdits), le AuthService et les storage adapters ont été copiés localement dans chaque app. La logique reste identique.

2. **Mock only** : Cette architecture est un mock pour le développement. Pour la production, remplacer le mock par une vraie implémentation API.

3. **TODO comments** : Tous les fichiers contiennent des TODO pour indiquer où reconnecter avec la nouvelle API backend.

4. **TypeScript** : La version mobile utilise TypeScript avec des interfaces typées pour une meilleure sécurité des types.

5. **AsyncStorage build fix** : Le fichier i18n/index.ts a été modifié pour gérer le cas où AsyncStorage n'est pas disponible pendant le build.

---

## 12. Prochaines Étapes

Pour passer en production :

1. Remplacer le mock `MOCK_USERS` par de vrais appels API
2. Implémenter la validation réelle du mot de passe
3. Connecter le AuthService à la nouvelle API backend
4. Supprimer les TODO comments une fois l'intégration terminée
5. Tester avec des utilisateurs réels

---

**Fin de la documentation d'architecture**
