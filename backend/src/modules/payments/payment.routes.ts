import { Router } from 'express';
import { PaymentController } from './payment.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { processPaymentSchema } from './payment.schema.js';

const router = Router();

router.use(authenticate);

router.get('/order/:orderId', PaymentController.getPayment);
router.post('/process', validate(processPaymentSchema), PaymentController.retryPayment);

export default router;
