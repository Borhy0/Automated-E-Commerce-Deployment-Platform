import { Router } from 'express';
import { UserController } from './user.controller.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { updateProfileSchema, updateUserRoleSchema } from './user.schema.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate);

// Profile
router.get('/profile', UserController.getProfile);
router.patch('/profile', validate(updateProfileSchema), UserController.updateProfile);

// Admin-only management
router.get('/', requireRole(Role.ADMIN), UserController.listUsers);
router.patch('/:id/role', requireRole(Role.ADMIN), validate(updateUserRoleSchema), UserController.updateUserRole);

export default router;
