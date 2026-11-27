import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Check, Star } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Badge } from './Badge';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }
    try {
      setLoading(true);
      await addToCart(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err: any) {
      alert(err?.response?.data?.message || err.message || 'Failed to add item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group flex flex-col bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-teal-500/30 transition-all duration-300 overflow-hidden">
      {/* Product Image */}
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {product.isFeatured && (
          <div className="absolute top-3 left-3">
            <Badge variant="primary">Featured</Badge>
          </div>
        )}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
            <span className="bg-rose-500 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          {product.category && (
            <span className="text-xs font-medium text-teal-600 uppercase tracking-wider mb-1 block">
              {product.category.name}
            </span>
          )}
          <Link to={`/products/${product.slug}`}>
            <h3 className="font-semibold text-slate-900 group-hover:text-teal-600 line-clamp-1 transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-sm text-slate-500 line-clamp-2">
            {product.description}
          </p>

          <div className="mt-3 flex items-center gap-1 text-amber-400">
            <Star className="w-4 h-4 fill-amber-400" />
            <Star className="w-4 h-4 fill-amber-400" />
            <Star className="w-4 h-4 fill-amber-400" />
            <Star className="w-4 h-4 fill-amber-400" />
            <Star className="w-4 h-4 fill-amber-400 text-amber-400/50" />
            <span className="text-xs text-slate-400 font-medium ml-1">4.8 (120+)</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block font-normal">Price</span>
            <span className="text-xl font-bold text-slate-900">${product.price.toFixed(2)}</span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0 || loading}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all shadow-sm ${
              added
                ? 'bg-emerald-600 text-white'
                : 'bg-teal-600 hover:bg-teal-700 active:scale-95 text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" /> Added
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
