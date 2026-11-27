import { Router } from 'express';
import { StatsController } from './stats.controller.js';
import { authenticate, requireRole } from '../../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.use(authenticate, requireRole(Role.ADMIN));

router.get('/dashboard', StatsController.getDashboard);

export default router;
