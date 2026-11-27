import { Request, Response, NextFunction } from 'express';
import { CartService } from './cart.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class CartController {
  static async getCart(req: Request, res: Response, next: NextFunction) {
    try {
      const cart = await CartService.getOrCreateCart(req.user!.id);
      return sendSuccess(res, cart, 'Shopping cart retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async addItem(req: Request, res: Response, next: NextFunction) {
    try {
      const { productId, quantity } = req.body;
      const cart = await CartService.addItem(req.user!.id, productId, quantity || 1);
      return sendSuccess(res, cart, 'Item added to cart successfully');
    } catch (error) {
      next(error);
    }
  }

  static async updateItem(req: Request, res: Response, next: NextFunction) {
    try {
      const { itemId } = req.params;
      const { quantity } = req.body;
      const cart = await CartService.updateItem(req.user!.id, itemId, quantity);
      return sendSuccess(res, cart, 'Cart updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async removeItem(req: Request, res: Response, next: NextFunction) {
    try {
      const { itemId } = req.params;
      const cart = await CartService.removeItem(req.user!.id, itemId);
      return sendSuccess(res, cart, 'Item removed from cart successfully');
    } catch (error) {
      next(error);
    }
  }

  static async clearCart(req: Request, res: Response, next: NextFunction) {
    try {
      const cart = await CartService.clearCart(req.user!.id);
      return sendSuccess(res, cart, 'Cart cleared successfully');
    } catch (error) {
      next(error);
    }
  }
}
