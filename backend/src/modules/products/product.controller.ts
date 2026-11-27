import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class ProductController {
  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { page, limit, search, categoryId, minPrice, maxPrice, sortBy, featured } = req.query;
      const isAdminRequest = req.user?.role === 'ADMIN' && req.query.adminView === 'true';

      const result = await ProductService.list({
        page: page ? parseInt(page as string, 10) : 1,
        limit: limit ? parseInt(limit as string, 10) : 12,
        search: search as string,
        categoryId: categoryId as string,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
        sortBy: sortBy as any,
        featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
        includeInactive: isAdminRequest,
      });

      return sendSuccess(res, result.items, 'Products retrieved successfully', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.getById(req.params.id);
      return sendSuccess(res, product, 'Product retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.getBySlug(req.params.slug);
      return sendSuccess(res, product, 'Product retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const created = await ProductService.create(req.body);
      return sendSuccess(res, created, 'Product created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const updated = await ProductService.update(req.params.id, req.body);
      return sendSuccess(res, updated, 'Product updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await ProductService.delete(req.params.id);
      return sendSuccess(res, null, 'Product deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}
