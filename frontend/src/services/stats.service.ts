import api from './api';
import { DashboardStats, ApiResponse } from '../types';

export const StatsService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await api.get<ApiResponse<DashboardStats>>('/stats/dashboard');
    return res.data.data;
  },
};

export { UserService } from './user.service';
