import { prisma } from '../../config/prisma.js';
import { NotFoundError, BadRequestError } from '../../utils/errors.js';
import { PaymentStatus } from '@prisma/client';

export interface PaymentGatewayResponse {
  success: boolean;
  transactionId: string;
  status: PaymentStatus;
  message: string;
}

export class PaymentGatewayAdapter {
  /**
   * Simulated Payment Gateway Adapter.
   * In production, this can be swapped with Stripe/PayPal SDK without changing business interfaces.
   */
  static async charge(amount: number, currency = 'USD'): Promise<PaymentGatewayResponse> {
    // Simulate real gateway network handshake and verification
    const randomSuccess = true; // In development/demo, simulate successful authorization

    if (!randomSuccess) {
      return {
        success: false,
        transactionId: `TXN-FAILED-${Date.now()}`,
        status: PaymentStatus.FAILED,
        message: 'Payment was declined by issuing bank',
      };
    }

    return {
      success: true,
      transactionId: `SIM_CH_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      status: PaymentStatus.COMPLETED,
      message: `Successfully processed \$${amount.toFixed(2)} ${currency}`,
    };
  }
}

export class PaymentService {
  static async getPaymentByOrderId(orderId: string) {
    const payment = await prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: {
          select: { orderNumber: true, totalAmount: true, status: true },
        },
      },
    });

    if (!payment) {
      throw new NotFoundError('Payment record not found for this order');
    }
    return payment;
  }

  static async retryPayment(orderId: string, paymentMethod: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true },
    });

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (order.payment && order.payment.status === PaymentStatus.COMPLETED) {
      throw new BadRequestError('This order has already been paid for.');
    }

    const gatewayResult = await PaymentGatewayAdapter.charge(order.totalAmount);

    if (order.payment) {
      return prisma.payment.update({
        where: { id: order.payment.id },
        data: {
          status: gatewayResult.status,
          transactionId: gatewayResult.transactionId,
          paymentMethod,
        },
      });
    }

    return prisma.payment.create({
      data: {
        orderId: order.id,
        amount: order.totalAmount,
        status: gatewayResult.status,
        provider: 'SIMULATED_GATEWAY',
        paymentMethod,
        transactionId: gatewayResult.transactionId,
      },
    });
  }
}
