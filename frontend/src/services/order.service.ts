import api from './api';
import { Order, ApiResponse, OrderStatus } from '../types';

export const OrderService = {
  async createOrder(data: {
    shippingAddress: string;
    contactPhone: string;
    notes?: string;
    paymentMethod?: string;
  }): Promise<Order> {
    const res = await api.post<ApiResponse<Order>>('/orders', data);
    return res.data.data;
  },

  async getMyOrders(): Promise<Order[]> {
    const res = await api.get<ApiResponse<Order[]>>('/orders/my-orders');
    return res.data.data;
  },

  async getOrderById(id: string): Promise<Order> {
    const res = await api.get<ApiResponse<Order>>(`/orders/${id}`);
    return res.data.data;
  },

  async getAllOrders(page = 1, limit = 20, status?: string): Promise<{ items: Order[]; meta: any }> {
    const res = await api.get<ApiResponse<Order[]>>('/orders', {
      params: { page, limit, status },
    });
    return {
      items: res.data.data,
      meta: res.data.meta,
    };
  },

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const res = await api.patch<ApiResponse<Order>>(`/orders/${id}/status`, { status });
    return res.data.data;
  },
};
