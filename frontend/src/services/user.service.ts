import api from './api';
import { User, ApiResponse, Role } from '../types';

export const UserService = {
  async getProfile(): Promise<User> {
    const res = await api.get<ApiResponse<User>>('/users/profile');
    return res.data.data;
  },

  async updateProfile(data: { name?: string; phone?: string; address?: string }): Promise<User> {
    const res = await api.patch<ApiResponse<User>>('/users/profile', data);
    return res.data.data;
  },

  async listUsers(page = 1, limit = 20, search?: string): Promise<{ items: User[]; meta: any }> {
    const res = await api.get<ApiResponse<User[]>>('/users', {
      params: { page, limit, search },
    });
    return {
      items: res.data.data,
      meta: res.data.meta,
    };
  },

  async updateUserRole(id: string, role: Role): Promise<User> {
    const res = await api.patch<ApiResponse<User>>(`/users/${id}/role`, { role });
    return res.data.data;
  },
};
