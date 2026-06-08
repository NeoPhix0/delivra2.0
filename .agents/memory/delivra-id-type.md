---
name: Delivra Prisma Int ID type
description: All Prisma model IDs are Int, but Express URL params are strings — always parseInt().
---

## Rule
Every controller that reads an ID from `req.params` must do:
```js
const id = parseInt(req.params.id, 10);
if (isNaN(id)) return res.status(400).json({ message: 'Invalid ID' });
```

**Why:** Prisma `@id @default(autoincrement())` produces `Int` fields. Passing a string to a Prisma `where: { id: "5" }` query causes a silent type mismatch (Prisma throws a validation error at runtime).

**How to apply:** deliveryController, driverController, notificationController — any route with `:id` param.
Also applies to route ordering: specific string segments (`/history`, `/available`) must be registered BEFORE `/:id` routes or Express will treat them as param values.
