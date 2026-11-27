import { Router } from 'express';
import { CategoryController } from './category.controller.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { createCategorySchema, updateCategorySchema } from './category.schema.js';
import { Role } from '@prisma/client';

const router = Router();

// Public routes
router.get('/', CategoryController.getAll);
router.get('/slug/:slug', CategoryController.getBySlug);
router.get('/:id', CategoryController.getById);

// Admin-only routes
router.post(
  '/',
  authenticate,
  requireRole(Role.ADMIN),
  validate(createCategorySchema),
  CategoryController.create
);

router.put(
  '/:id',
  authenticate,
  requireRole(Role.ADMIN),
  validate(updateCategorySchema),
  CategoryController.update
);

router.delete(
  '/:id',
  authenticate,
  requireRole(Role.ADMIN),
  CategoryController.delete
);

export default router;
