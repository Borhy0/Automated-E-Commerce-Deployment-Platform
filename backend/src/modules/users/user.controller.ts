import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { Role } from '@prisma/client';

export class UserController {
  static async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await UserService.getProfile(req.user!.id);
      return sendSuccess(res, profile, 'User profile retrieved');
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await UserService.updateProfile(req.user!.id, req.body);
      return sendSuccess(res, updated, 'Profile updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async listUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const role = req.query.role as Role | undefined;
      const search = req.query.search as string | undefined;

      const result = await UserService.listUsers(page, limit, role, search);
      return sendSuccess(res, result.items, 'Users retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async updateUserRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { role } = req.body;
      const updated = await UserService.updateUserRole(req.params.id, role);
      return sendSuccess(res, updated, 'User role updated successfully');
    } catch (error) {
      next(error);
    }
  }
}
