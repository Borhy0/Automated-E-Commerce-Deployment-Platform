import { Router } from 'express';
import { OrderController } from './order.controller.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createOrderSchema, updateOrderStatusSchema } from './order.schema.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// Customer endpoints
router.post('/', validate(createOrderSchema), OrderController.createOrder);
router.get('/my-orders', OrderController.getCustomerOrders);
router.get('/:id', OrderController.getOrderById);

// Admin endpoints
router.get('/', requireRole(Role.ADMIN), OrderController.getAllOrders);
router.patch(
  '/:id/status',
  requireRole(Role.ADMIN),
  validate(updateOrderStatusSchema),
  OrderController.updateStatus
);

export default router;
