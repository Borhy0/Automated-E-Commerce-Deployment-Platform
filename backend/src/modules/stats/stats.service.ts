import { prisma } from '../../config/prisma.js';
import { OrderStatus } from '@prisma/client';

export class StatsService {
  static async getAdminDashboardStats() {
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      orders,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.findMany({
        where: {
          status: { not: OrderStatus.CANCELLED },
        },
        select: {
          totalAmount: true,
          createdAt: true,
          status: true,
        },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 15 } },
        select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          price: true,
          category: { select: { name: true } },
        },
        take: 10,
        orderBy: { stock: 'asc' },
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
          payment: { select: { status: true, paymentMethod: true } },
        },
      }),
    ]);

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    // Group sales by month or recent days for charts
    const salesByDateMap: Record<string, number> = {};
    const last7Days: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      salesByDateMap[key] = 0;
      last7Days.push(key);
    }

    orders.forEach((o) => {
      const key = o.createdAt.toISOString().slice(0, 10);
      if (salesByDateMap[key] !== undefined) {
        salesByDateMap[key] += o.totalAmount;
      }
    });

    const salesTrend = last7Days.map((date) => ({
      date,
      revenue: Number((salesByDateMap[date] || 0).toFixed(2)),
    }));

    // Status breakdown
    const ordersByStatus = {
      pending: orders.filter((o) => o.status === OrderStatus.PENDING).length,
      processing: orders.filter((o) => o.status === OrderStatus.PROCESSING).length,
      shipped: orders.filter((o) => o.status === OrderStatus.SHIPPED).length,
      delivered: orders.filter((o) => o.status === OrderStatus.DELIVERED).length,
    };

    return {
      summary: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders,
        totalProducts,
        totalCustomers: totalUsers,
      },
      salesTrend,
      ordersByStatus,
      lowStockProducts,
      recentOrders,
    };
  }
}
