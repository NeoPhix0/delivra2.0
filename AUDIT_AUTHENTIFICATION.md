# Audit du Flux d'Authentification - Delivra Web & Mobile

**Date :** 4 Juin 2026  
**Objectif :** Analyser le flux complet d'authentification et identifier les erreurs runtime potentielles

---

## 1. Delivra-Web

### 1.1 Écran Login

**Fichier :** `src/pages/public/Login.js`

**Utilisation du service mocké :**
```javascript
const response = await authService.login({
  email: formData.email,
  password: formData.password,
});
```
- ✅ Utilise bien `authService.login()` du mock
- ✅ Passe les credentials au mock

**Redirection après connexion :**
```javascript
login(response.user, response.token);
showSuccess(`${t('nav_hello')}, ${response.user.full_name || response.user.email.split('@')[0]}!`);
navigate('/welcome');
```
- ⚠️ Attend `response.user.full_name` (absent du mock)
- ⚠️ Attend `response.user.email` (présent dans le mock)

### 1.2 Mock AuthService (Web)

**Fichier :** `src/services/api.js`

**Retour actuel :**
```javascript
login: async (credentials) => ({ 
  token: 'mock-token', 
  user: { id: 'mock-id', email: credentials?.email || 'mock@example.com' } 
})
```

**Champs manquants :**
- ❌ `user.role` - Attendu par AuthContext
- ❌ `user.full_name` - Attendu par Login.js et AuthContext

### 1.3 AuthContext (Web)

**Fichier :** `src/context/AuthContext.js`

**Stockage des données :**
```javascript
const login = useCallback((user, token) => {
  localStorage.setItem('authToken', token);
  localStorage.setItem('isAuthenticated', 'true');
  localStorage.setItem('userRole', user.role);  // ❌ user.role est undefined
  localStorage.setItem('userName', user.full_name || user.email?.split('@')[0] || '');  // ⚠️ user.full_name est undefined
  localStorage.setItem('userEmail', user.email || '');
  localStorage.setItem('userId', user.id);
  setAuth(readAuthFromStorage());
}, []);
```

**Problèmes identifiés :**
- ❌ `user.role` est undefined → localStorage stocke "undefined"
- ⚠️ `user.full_name` est undefined → utilise fallback `user.email?.split('@')[0]`

### 1.4 Dashboards (Web)

**Client Dashboard :**
- Utilise `localStorage.getItem('userId')` ✅
- Utilise `localStorage.getItem('userName')` ✅ (fallback fonctionne)
- Utilise `localStorage.getItem('userEmail')` ✅

**Driver Dashboard :**
- Utilise `localStorage.getItem('userName')` ✅
- Utilise `localStorage.getItem('userEmail')` ✅
- Utilise `localStorage.getItem('userId')` ✅

**Admin Dashboard :**
- Attend `user.full_name` dans les données API ⚠️
- Attend `user.role` dans les données API ❌

### 1.5 Erreurs Runtime Potentielles (Web)

**Erreur critique :**
```javascript
localStorage.setItem('userRole', user.role);  // user.role = undefined
```
- Impact : Le rôle sera stocké comme "undefined" (string)
- Conséquence : Les vérifications de rôle dans les dashboards ne fonctionneront pas correctement

**Erreur mineure :**
```javascript
showSuccess(`${t('nav_hello')}, ${response.user.full_name || response.user.email.split('@')[0]}!`);
```
- Impact : Utilisera le fallback `response.user.email.split('@')[0]` si email existe
- Conséquence : Affichera le nom d'utilisateur au lieu du full_name (acceptable)

---

## 2. Delivra-Mobile

### 2.1 Écran Login

**Fichier :** `app/(auth)/login.tsx`

**Import du service :**
```javascript
import { authService } from "../services/api";
```
- Importe depuis `/delivra-mobile/services/api.ts` ✅

**Utilisation du service mocké :**
```javascript
const response = await authService.login({ email, password });
```
- ✅ Utilise bien `authService.login()` du mock

**Redirection selon le rôle :**
```javascript
if (response.user && response.user.role) {
  switch (response.user.role) {
    case "admin": router.replace("/admin"); break;
    case "driver": router.replace("/driver"); break;
    case "client": default: router.replace("/(tabs)"); break;
  }
} else {
  router.replace("/(tabs)");
}
```
- ❌ Attend `response.user.role` (absent du mock)
- ⚠️ Fallback vers "/(tabs)" si role absent

**Commentaire trompeur :**
```javascript
// Le token et les infos utilisateur sont automatiquement sauvegardés
// par ReactNativeStorageAdapter via delivra-shared
```
- ❌ delivra-shared n'est PAS importé
- ❌ ReactNativeStorageAdapter n'est PAS utilisé
- ❌ Le token N'EST PAS sauvegardé automatiquement

### 2.2 Mock AuthService (Mobile)

**Fichier :** `services/api.ts`

**Retour actuel :**
```javascript
login: async (credentials?: any) => ({ 
  token: 'mock-token', 
  user: { id: 'mock-id', email: credentials?.email || 'mock@example.com' } 
})
```

**Champs manquants :**
- ❌ `user.role` - Attendu par login.tsx pour la redirection
- ❌ `user.full_name` - Potentiellement utilisé par les dashboards

**Fichier secondaire :** `app/services/api.ts`
```javascript
login: async () => ({ token: 'mock-token', user: { id: 'mock-id' } })
```
- ❌ Même pas d'email dans ce fichier
- Ce fichier n'est PAS utilisé par login.tsx

### 2.3 Stockage (Mobile)

**Problème critique :**
- ❌ Aucun mécanisme de stockage du token ou des infos utilisateur
- ❌ Le mock `storageAdapter` dans `app/services/api.ts` n'est PAS connecté
- ❌ Les données ne sont PAS persistantes entre les sessions

### 2.4 Dashboards (Mobile)

**Tabs (Client) :**
- Importe `authService` depuis `../services/api` ✅
- Utilise `deliveryService` mocké ✅
- Ne vérifie PAS l'authentification ⚠️

### 2.5 Erreurs Runtime Potentielles (Mobile)

**Erreur critique :**
```javascript
if (response.user && response.user.role) {
  switch (response.user.role) { ... }
}
```
- Impact : `response.user.role` est undefined
- Conséquence : Toujours redirigé vers "/(tabs)" (client) même si on veut admin/driver
- **Erreur de logique de rôle**

**Erreur critique :**
```javascript
// Le token et les infos utilisateur sont automatiquement sauvegardés
// par ReactNativeStorageAdapter via delivra-shared
```
- Impact : Commentaire trompeur, rien n'est sauvegardé
- Conséquence : L'utilisateur n'est PAS authentifié réellement
- **Aucune persistance de session**

---

## 3. Résumé des Problèmes

### 3.1 Problèmes Critiques

**Web :**
1. ❌ `user.role` absent du mock → localStorage stocke "undefined"
2. ❌ Les dashboards ne peuvent pas vérifier le rôle correctement

**Mobile :**
1. ❌ `user.role` absent du mock → Redirection toujours vers client
2. ❌ Aucun stockage du token → Pas de persistance de session
3. ❌ Commentaire trompeur sur le stockage automatique

### 3.2 Problèmes Mineurs

**Web :**
1. ⚠️ `user.full_name` absent du mock → Utilise fallback email (acceptable)

**Mobile :**
1. ⚠️ Deux fichiers api.ts différents avec des mocks incohérents

### 3.3 Champs Requis par les Apps

**Champs attendus par Web :**
- `user.id` ✅
- `user.email` ✅
- `user.role` ❌ MANQUANT
- `user.full_name` ⚠️ MANQUANT (avec fallback)

**Champs attendus par Mobile :**
- `user.id` ✅
- `user.email` ✅
- `user.role` ❌ MANQUANT
- `user.full_name` ❌ MANQUANT

---

## 4. Recommandations

### 4.1 Corrections Requises (Critique)

**Web - delivra-web/src/services/api.js :**
```javascript
login: async (credentials) => ({ 
  token: 'mock-token', 
  user: { 
    id: 'mock-id', 
    email: credentials?.email || 'mock@example.com',
    role: 'client',  // ← AJOUTER
    full_name: 'Mock User'  // ← AJOUTER
  } 
})
```

**Mobile - delivra-mobile/services/api.ts :**
```javascript
login: async (credentials?: any) => ({ 
  token: 'mock-token', 
  user: { 
    id: 'mock-id', 
    email: credentials?.email || 'mock@example.com',
    role: 'client',  // ← AJOUTER
    full_name: 'Mock User'  // ← AJOUTER
  } 
})
```

**Mobile - delivra-mobile/app/(auth)/login.tsx :**
- Supprimer ou corriger le commentaire trompeur sur le stockage automatique
- Implémenter un vrai stockage du token (AsyncStorage)

### 4.2 Améliorations Optionnelles

- Unifier les deux fichiers api.ts dans mobile
- Ajouter un paramètre pour choisir le rôle dans le mock (pour tester admin/driver)
- Implémenter un vrai AuthContext pour mobile

---

**Fin de l'audit d'authentification**
