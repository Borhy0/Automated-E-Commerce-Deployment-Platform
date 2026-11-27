import { Request, Response, NextFunction } from 'express';
import { OrderService } from './order.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { OrderStatus } from '@prisma/client';

export class OrderController {
  static async createOrder(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await OrderService.createOrder(req.user!.id, req.body);
      return sendSuccess(res, order, 'Order created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getCustomerOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const orders = await OrderService.getCustomerOrders(req.user!.id);
      return sendSuccess(res, orders, 'Orders retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getAllOrders(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const status = req.query.status as OrderStatus | undefined;

      const result = await OrderService.getAllOrders(page, limit, status);
      return sendSuccess(res, result.items, 'All orders retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  static async getOrderById(req: Request, res: Response, next: NextFunction) {
    try {
      const order = await OrderService.getOrderById(
        req.params.id,
        req.user!.id,
        req.user!.role
      );
      return sendSuccess(res, order, 'Order retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.body;
      const updated = await OrderService.updateStatus(req.params.id, status);
      return sendSuccess(res, updated, 'Order status updated successfully');
    } catch (error) {
      next(error);
    }
  }
}
