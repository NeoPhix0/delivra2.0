---
name: Delivra role normalization
description: Backend stores/returns uppercase roles; frontend expects lowercase. Normalization points.
---

## Rule
Backend JWT and Prisma enum: `CLIENT`, `DRIVER`, `ADMIN` (uppercase).  
Frontend AuthGuard and all role checks: `client`, `driver`, `admin` (lowercase).

**Why:** Prisma enums are uppercase by convention; the frontend was written assuming lowercase strings.

**How to apply:** Normalize at exactly two points — never elsewhere:
1. `webStorageAdapter.setUser()` — `role.toLowerCase()` before writing to localStorage.
2. `AuthContext.login()` and `AuthContext.restoreSession()` — `(role || '').toLowerCase()` when setting state.
