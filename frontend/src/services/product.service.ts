import api from './api';
import { Product, ApiResponse } from '../types';

export interface ProductQueryFilter {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price-asc' | 'price-desc' | 'newest' | 'name';
  featured?: boolean;
  adminView?: boolean;
}

export const ProductService = {
  async list(filters: ProductQueryFilter = {}): Promise<{ items: Product[]; meta: any }> {
    const res = await api.get<ApiResponse<Product[]>>('/products', { params: filters });
    return {
      items: res.data.data,
      meta: res.data.meta,
    };
  },

  async getById(id: string): Promise<Product> {
    const res = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return res.data.data;
  },

  async getBySlug(slug: string): Promise<Product> {
    const res = await api.get<ApiResponse<Product>>(`/products/slug/${slug}`);
    return res.data.data;
  },

  async create(data: Partial<Product>): Promise<Product> {
    const res = await api.post<ApiResponse<Product>>('/products', data);
    return res.data.data;
  },

  async update(id: string, data: Partial<Product>): Promise<Product> {
    const res = await api.put<ApiResponse<Product>>(`/products/${id}`, data);
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  },
};
