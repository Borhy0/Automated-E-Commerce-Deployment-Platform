import { Request, Response, NextFunction } from 'express';
import { PaymentService } from './payment.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class PaymentController {
  static async getPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const payment = await PaymentService.getPaymentByOrderId(req.params.orderId);
      return sendSuccess(res, payment, 'Payment record retrieved');
    } catch (error) {
      next(error);
    }
  }

  static async retryPayment(req: Request, res: Response, next: NextFunction) {
    try {
      const { orderId, paymentMethod } = req.body;
      const payment = await PaymentService.retryPayment(orderId, paymentMethod);
      return sendSuccess(res, payment, 'Payment processed successfully');
    } catch (error) {
      next(error);
    }
  }
}
