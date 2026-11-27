import { z } from 'zod';

export const addItemToCartSchema = z.object({
  body: z.object({
    productId: z.string().uuid('Valid product ID required'),
    quantity: z.number().int().positive('Quantity must be at least 1'),
  }),
});

export const updateCartItemSchema = z.object({
  body: z.object({
    quantity: z.number().int().min(0, 'Quantity cannot be negative'),
  }),
  params: z.object({
    itemId: z.string().uuid(),
  }),
});
