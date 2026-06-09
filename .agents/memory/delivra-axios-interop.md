---
name: Delivra axios CJS/ESM interop
description: How to safely use axios in delivra-shared so it works in both Node.js and webpack (CRA browser bundles).
---

## Rule
Do NOT let webpack resolve `axios` inside `delivra-shared` for the browser. Instead, create the axios instance in `delivra-web` and pass it as the 4th arg to `createDelivraApi`.

**Why:** `delivra-shared` is CJS and does `require('axios')`. Webpack (CRA) resolves axios via its `exports` map with the `browser` condition, picking up the ESM `index.js`. The resulting module doesn't have `create` directly accessible, causing `axios.create is not a function`. The `_axiosLib.default || _axiosLib` pattern alone is NOT sufficient to fix this.

**The working fix:**
1. `axios` is installed as a direct dep in `delivra-web`
2. `delivra-web/src/services/apiClient.js` imports axios directly, creates the instance, and passes it as `prebuiltAxiosInstance` to `createDelivraApi(url, storage, onUnauth, axiosInstance)`
3. `delivra-shared/src/index.js` accepts optional 4th arg `prebuiltAxiosInstance` and skips `createApiInstance` when provided

**How to apply:** Keep this pattern whenever the web frontend needs to call `createDelivraApi`. The mobile app (React Native) uses `createApiInstance` directly and is unaffected.
