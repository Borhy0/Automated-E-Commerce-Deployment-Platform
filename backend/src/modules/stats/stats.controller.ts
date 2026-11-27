import { Request, Response, NextFunction } from 'express';
import { StatsService } from './stats.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class StatsController {
  static async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await StatsService.getAdminDashboardStats();
      return sendSuccess(res, stats, 'Admin dashboard statistics retrieved');
    } catch (error) {
      next(error);
    }
  }
}
