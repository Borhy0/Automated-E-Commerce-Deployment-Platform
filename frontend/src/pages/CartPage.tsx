import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const CartPage: React.FC = () => {
  const { cart, isLoading, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Sign in to view your cart</h2>
        <p className="text-sm text-slate-500">
          Your shopping bag is tied to your account across devices.
        </p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white bg-teal-600 hover:bg-teal-700 transition"
        >
          Sign In Now
        </Link>
      </div>
    );
  }

  if (isLoading && !cart) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const items = cart?.items || [];

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto py-24 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Your bag is empty</h2>
        <p className="text-sm text-slate-500">
          Looks like you haven't added any gear to your cart yet.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-white bg-teal-600 hover:bg-teal-700 transition"
        >
          Start Exploring <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Shopping Bag</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review your selected items and proceed to secure checkout.
          </p>
        </div>
        <button
          onClick={() => clearCart()}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 p-2 rounded-lg hover:bg-rose-50 transition"
        >
          <Trash2 className="w-3.5 h-3.5" /> Empty Bag
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
            {items.map((item) => (
              <div key={item.id} className="p-5 flex flex-col sm:flex-row items-center gap-5">
                <Link
                  to={`/products/${item.product.slug}`}
                  className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0"
                >
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 text-center sm:text-left">
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="font-bold text-slate-900 hover:text-teal-600 transition"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Unit Price: ${item.product.price.toFixed(2)}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200/60 font-bold transition text-xs"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-xs font-semibold text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200/60 font-bold transition text-xs disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <div className="text-right min-w-[80px]">
                  <span className="font-bold text-slate-900 text-base">
                    ${item.subtotal.toFixed(2)}
                  </span>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:text-teal-700"
          >
            ← Continue shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <h2 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Order Summary
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal ({cart?.totalQuantity} items)</span>
              <span className="font-semibold text-slate-900">
                ${cart?.subtotalAmount.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Estimated Tax (8%)</span>
              <span className="font-semibold text-slate-900">
                ${cart?.taxEstimated.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Standard Shipping</span>
              <span className="font-semibold text-slate-900">
                {cart?.shippingEstimated === 0 ? (
                  <span className="text-emerald-600 font-bold">FREE</span>
                ) : (
                  `$${cart?.shippingEstimated.toFixed(2)}`
                )}
              </span>
            </div>

            {cart && cart.subtotalAmount < 100 && (
              <p className="text-[11px] text-teal-700 bg-teal-50 p-2.5 rounded-lg">
                💡 Add ${(100 - cart.subtotalAmount).toFixed(2)} more to qualify for free shipping!
              </p>
            )}

            <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="text-xl text-teal-700">${cart?.finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-teal-600 hover:bg-teal-700 shadow-md shadow-teal-500/20 flex items-center justify-center gap-2 transition active:scale-95"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>256-bit SSL encrypted checkout</span>
          </div>
        </div>
      </div>
    </div>
  );
};
