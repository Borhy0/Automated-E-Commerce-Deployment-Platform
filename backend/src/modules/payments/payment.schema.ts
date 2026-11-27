import { z } from 'zod';

export const processPaymentSchema = z.object({
  body: z.object({
    orderId: z.string().uuid(),
    paymentMethod: z.enum(['CREDIT_CARD_SIMULATION', 'PAYPAL_SIMULATION', 'MOCK_WIRE']),
    // Only mock non-sensitive token or dummy last4 digits, never store raw card numbers
    mockToken: z.string().optional(),
    cardholderName: z.string().min(2).optional(),
    cardLast4: z.string().length(4).optional(),
  }),
});
