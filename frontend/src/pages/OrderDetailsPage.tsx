import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Truck, ShieldCheck, MapPin, Phone, CreditCard } from 'lucide-react';
import { Order } from '../types';
import { OrderService } from '../services/order.service';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Badge } from '../components/Badge';

export const OrderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const justPlaced = (location.state as any)?.orderPlaced;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    OrderService.getOrderById(id)
      .then(setOrder)
      .catch((err) => console.error('Failed to load order:', err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  if (!order) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Order Not Found</h3>
        <Link
          to="/dashboard/orders"
          className="text-xs font-semibold text-teal-600 hover:text-teal-700"
        >
          ← Back to Order History
        </Link>
      </div>
    );
  }

  const steps = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
  const currentStepIndex = steps.indexOf(order.status);

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        to="/dashboard/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Orders
      </Link>

      {/* Confirmation notification banner */}
      {justPlaced && (
        <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex items-center gap-4 text-emerald-900">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-sm">Thank you! Your order has been placed successfully.</h3>
            <p className="text-xs text-emerald-700 mt-0.5">
              Order confirmation reference: <span className="font-mono font-bold">{order.orderNumber}</span>
            </p>
          </div>
        </div>
      )}

      {/* Order Status Stepper */}
      {order.status !== 'CANCELLED' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">
            Fulfillment Progress
          </h3>
          <div className="grid grid-cols-4 gap-2 text-center relative">
            {steps.map((st, idx) => {
              const isDone = currentStepIndex >= idx;
              const isCurrent = currentStepIndex === idx;
              return (
                <div key={st} className="flex flex-col items-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-teal-600 text-white ring-4 ring-teal-100'
                        : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                  </div>
                  <span
                    className={`text-[11px] font-semibold mt-2 ${
                      isCurrent ? 'text-teal-700' : isDone ? 'text-slate-800' : 'text-slate-400'
                    }`}
                  >
                    {st}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Order Details Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Order Items ({order.items.length})
              </h2>
              <span className="text-xs font-mono text-slate-400">ID: {order.orderNumber}</span>
            </div>
            <Badge variant="primary">{order.status}</Badge>
          </div>

          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center gap-4">
                <img
                  src={item.product?.imageUrl}
                  alt={item.product?.name}
                  className="w-14 h-14 rounded-xl object-cover bg-slate-100 flex-shrink-0"
                />
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900 text-sm">{item.product?.name}</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    ${item.unitPrice.toFixed(2)} × {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-slate-900 text-sm">
                  ${item.subtotal.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing calculations */}
          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">
                ${(order.totalAmount * 0.92).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Estimated Tax (8%)</span>
              <span className="font-semibold text-slate-900">
                ${(order.totalAmount * 0.08).toFixed(2)}
              </span>
            </div>
            <div className="border-t border-slate-100 pt-2 flex justify-between text-base font-bold text-slate-900">
              <span>Total Paid</span>
              <span className="text-teal-700">${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Meta */}
        <div className="space-y-6">
          {/* Shipping */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Shipping Destination
            </h3>
            <div className="flex items-start gap-3 text-xs text-slate-700">
              <MapPin className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
              <span>{order.shippingAddress}</span>
            </div>
            {order.contactPhone && (
              <div className="flex items-center gap-3 text-xs text-slate-700">
                <Phone className="w-4 h-4 text-teal-600 flex-shrink-0" />
                <span>{order.contactPhone}</span>
              </div>
            )}
            {order.notes && (
              <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                Notes: "{order.notes}"
              </p>
            )}
          </div>

          {/* Payment */}
          {order.payment && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Payment Verification
                </h3>
                <Badge variant={order.payment.status === 'COMPLETED' ? 'success' : 'warning'}>
                  {order.payment.status}
                </Badge>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <CreditCard className="w-4 h-4 text-teal-600" />
                  <span className="font-medium">{order.payment.paymentMethod}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                  Ref: {order.payment.transactionId}
                </div>
                <p className="text-[11px] text-slate-400">
                  Provider: {order.payment.provider}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
