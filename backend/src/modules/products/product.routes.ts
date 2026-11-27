import { Router } from 'express';
import { ProductController } from './product.controller.js';
import { authenticate, optionalAuthenticate, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  createProductSchema,
  updateProductSchema,
  getProductsQuerySchema,
} from './product.schema.js';
import { Role } from '@prisma/client';

const router = Router();

// Public routes (with optional auth for admin view)
router.get('/', optionalAuthenticate, validate(getProductsQuerySchema), ProductController.list);
router.get('/slug/:slug', ProductController.getBySlug);
router.get('/:id', ProductController.getById);

// Admin routes
router.post(
  '/',
  authenticate,
  requireRole(Role.ADMIN),
  validate(createProductSchema),
  ProductController.create
);

router.put(
  '/:id',
  authenticate,
  requireRole(Role.ADMIN),
  validate(updateProductSchema),
  ProductController.update
);

router.delete(
  '/:id',
  authenticate,
  requireRole(Role.ADMIN),
  ProductController.delete
);

export default router;
