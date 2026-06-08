---
name: Delivra axios CJS/ESM interop
description: How to safely require axios in delivra-shared so it works in both Node.js and webpack (CRA).
---

## Rule
In `delivra-shared/src/api/baseApi.js`, always resolve axios as:
```js
const _axiosLib = require('axios');
const axios = _axiosLib.default || _axiosLib;
```

**Why:** When webpack bundles a CJS `require('axios')` inside a nested local package, it may return `{ default: axiosInstance, … }` (the ESM interop shape) instead of the plain axios object. Without `|| _axiosLib`, `axios.create` is `undefined` and the entire API client fails to initialize.

**How to apply:** Any file inside delivra-shared that calls `require('axios')` should use this two-line pattern. Node.js is unaffected because `_axiosLib.default` is undefined there and falls through to `_axiosLib`.
