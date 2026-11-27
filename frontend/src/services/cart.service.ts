import api from './api';
import { Cart, ApiResponse } from '../types';

export const CartService = {
  async getCart(): Promise<Cart> {
    const res = await api.get<ApiResponse<Cart>>('/cart');
    return res.data.data;
  },

  async addItem(productId: string, quantity = 1): Promise<Cart> {
    const res = await api.post<ApiResponse<Cart>>('/cart/items', { productId, quantity });
    return res.data.data;
  },

  async updateItem(itemId: string, quantity: number): Promise<Cart> {
    const res = await api.put<ApiResponse<Cart>>(`/cart/items/${itemId}`, { quantity });
    return res.data.data;
  },

  async removeItem(itemId: string): Promise<Cart> {
    const res = await api.delete<ApiResponse<Cart>>(`/cart/items/${itemId}`);
    return res.data.data;
  },

  async clearCart(): Promise<Cart> {
    const res = await api.delete<ApiResponse<Cart>>('/cart');
    return res.data.data;
  },
};
