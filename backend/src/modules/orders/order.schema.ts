import { z } from 'zod';
import { OrderStatus } from '@prisma/client';

export const createOrderSchema = z.object({
  body: z.object({
    shippingAddress: z.string().min(5, 'Shipping address is required'),
    contactPhone: z.string().min(5, 'Contact phone is required'),
    notes: z.string().optional(),
    paymentMethod: z.enum(['CREDIT_CARD_SIMULATION', 'PAYPAL_SIMULATION', 'CASH_ON_DELIVERY']).default('CREDIT_CARD_SIMULATION'),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(OrderStatus),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});
