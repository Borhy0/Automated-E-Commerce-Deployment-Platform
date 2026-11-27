import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight, Clock } from 'lucide-react';
import { Order } from '../types';
import { OrderService } from '../services/order.service';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Badge } from '../components/Badge';

export const OrderHistoryPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    OrderService.getMyOrders()
      .then(setOrders)
      .catch((err) => console.error('Failed to load orders:', err))
      .finally(() => setLoading(false));
  }, []);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return 'success';
      case 'SHIPPED':
      case 'PROCESSING':
        return 'primary';
      case 'PENDING':
        return 'warning';
      case 'CANCELLED':
        return 'danger';
      default:
        return 'neutral';
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Package className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">No Orders Placed Yet</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          You haven't completed any orders yet. Discover our tech accessories and make your first checkout.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-xl text-xs font-bold hover:bg-teal-700 transition"
        >
          Explore Catalog <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
        {orders.map((order) => (
          <div key={order.id} className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-mono font-bold text-teal-700">
                  {order.orderNumber}
                </span>
                <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Placed on {new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant={getStatusVariant(order.status) as any}>
                  {order.status}
                </Badge>
                <Link
                  to={`/dashboard/orders/${order.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 hover:text-teal-700 px-3 py-1.5 rounded-lg border border-teal-200 hover:bg-teal-50 transition"
                >
                  View Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Items summary */}
            <div className="flex items-center gap-3 overflow-x-auto py-1">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 rounded-xl p-2 flex-shrink-0"
                >
                  <img
                    src={item.product?.imageUrl}
                    alt={item.product?.name}
                    className="w-9 h-9 rounded-lg object-cover"
                  />
                  <div className="text-[11px] pr-2">
                    <p className="font-semibold text-slate-800 line-clamp-1 max-w-[140px]">
                      {item.product?.name}
                    </p>
                    <p className="text-slate-400">Qty: {item.quantity} • ${item.subtotal.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-50 text-xs">
              <span className="text-slate-500">{order.items.length} item(s)</span>
              <span className="font-extrabold text-slate-900 text-sm">
                Total: ${order.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
