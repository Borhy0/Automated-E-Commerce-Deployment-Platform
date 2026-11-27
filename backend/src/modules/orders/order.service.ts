import { prisma } from '../../config/prisma.js';
import { NotFoundError, BadRequestError } from '../../utils/errors.js';
import { OrderStatus, PaymentStatus, Role } from '@prisma/client';

export class OrderService {
  static async createOrder(
    userId: string,
    data: {
      shippingAddress: string;
      contactPhone: string;
      notes?: string;
      paymentMethod?: string;
    }
  ) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestError('Your shopping cart is empty.');
    }

    // Run order placement in an atomic transaction
    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;

      // 1. Validate stock and calculate items
      for (const item of cart.items) {
        if (!item.product.isActive) {
          throw new BadRequestError(`Product "${item.product.name}" is no longer available.`);
        }
        if (item.product.stock < item.quantity) {
          throw new BadRequestError(
            `Insufficient stock for "${item.product.name}". Requested: ${item.quantity}, Available: ${item.product.stock}`
          );
        }
        subtotal += item.quantity * item.product.price;
      }

      const tax = Number((subtotal * 0.08).toFixed(2));
      const shipping = subtotal > 100 ? 0 : 15;
      const totalAmount = Number((subtotal + tax + shipping).toFixed(2));

      // 2. Generate unique human-readable order number
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const orderNumber = `ORD-${datePart}-${randomSuffix}`;

      // 3. Deduct stock
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      // 4. Create Order and OrderItems
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: OrderStatus.PROCESSING,
          totalAmount,
          shippingAddress: data.shippingAddress,
          contactPhone: data.contactPhone,
          notes: data.notes,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.product.price,
              subtotal: Number((item.quantity * item.product.price).toFixed(2)),
            })),
          },
          payment: {
            create: {
              amount: totalAmount,
              status: PaymentStatus.COMPLETED,
              provider: 'SIMULATED_GATEWAY',
              paymentMethod: data.paymentMethod || 'CREDIT_CARD_SIMULATION',
              transactionId: `TXN-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
            },
          },
        },
        include: {
          items: {
            include: { product: true },
          },
          payment: true,
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      });

      // 5. Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    return order;
  }

  static async getCustomerOrders(userId: string) {
    return prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getAllOrders(page = 1, limit = 20, status?: OrderStatus) {
    const skip = (page - 1) * limit;
    const where = status ? { status } : {};

    const [items, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          items: {
            include: { product: true },
          },
          payment: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getOrderById(id: string, userId: string, role: Role) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: true },
        },
        payment: true,
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundError('Order not found');
    }

    if (role !== Role.ADMIN && order.userId !== userId) {
      throw new NotFoundError('Order not found');
    }

    return order;
  }

  static async updateStatus(id: string, status: OrderStatus) {
    const existingOrder = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existingOrder) {
      throw new NotFoundError('Order not found');
    }

    // If order was cancelled, restore stock
    if (status === OrderStatus.CANCELLED && existingOrder.status !== OrderStatus.CANCELLED) {
      await prisma.$transaction(async (tx) => {
        for (const item of existingOrder.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: {
                increment: item.quantity,
              },
            },
          });
        }
        await tx.order.update({
          where: { id },
          data: { status },
        });
      });
    } else {
      await prisma.order.update({
        where: { id },
        data: { status },
      });
    }

    return prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: true },
        },
        payment: true,
        user: true,
      },
    });
  }
}
