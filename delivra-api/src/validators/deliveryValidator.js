/**
 * Schémas de validation Zod pour les livraisons
 */

const { z } = require('zod');

const createDeliverySchema = z.object({
  pickupAddress: z
    .string()
    .min(1, "L'adresse de récupération est requise")
    .max(500, "L'adresse de récupération ne peut pas dépasser 500 caractères"),
  deliveryAddress: z
    .string()
    .min(1, "L'adresse de livraison est requise")
    .max(500, "L'adresse de livraison ne peut pas dépasser 500 caractères"),
  pickupLat: z
    .number()
    .min(-90, 'La latitude de récupération doit être entre -90 et 90')
    .max(90, 'La latitude de récupération doit être entre -90 et 90')
    .optional(),
  pickupLng: z
    .number()
    .min(-180, 'La longitude de récupération doit être entre -180 et 180')
    .max(180, 'La longitude de récupération doit être entre -180 et 180')
    .optional(),
  deliveryLat: z
    .number()
    .min(-90, 'La latitude de livraison doit être entre -90 et 90')
    .max(90, 'La latitude de livraison doit être entre -90 et 90')
    .optional(),
  deliveryLng: z
    .number()
    .min(-180, 'La longitude de livraison doit être entre -180 et 180')
    .max(180, 'La longitude de livraison doit être entre -180 et 180')
    .optional(),
  notes: z
    .string()
    .max(1000, 'Les notes ne peuvent pas dépasser 1000 caractères')
    .optional(),
  categoryId: z.number().int().positive().optional(),
  weight: z.number().positive().optional(),
  totalPrice: z.number().nonnegative().optional(),
}).passthrough();

const updateStatusSchema = z.object({
  status: z.enum(
    ['PENDING', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'],
    { message: 'Statut invalide. Valeurs autorisées : PENDING, ASSIGNED, PICKED_UP, IN_TRANSIT, DELIVERED, CANCELLED' }
  ),
});

module.exports = {
  createDeliverySchema,
  updateStatusSchema,
};