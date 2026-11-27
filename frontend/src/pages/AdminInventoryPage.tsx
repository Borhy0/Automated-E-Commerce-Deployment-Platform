import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, RefreshCw } from 'lucide-react';
import { Product } from '../types';
import { ProductService } from '../services/product.service';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const AdminInventoryPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  const loadInventory = async () => {
    try {
      setLoading(true);
      const res = await ProductService.list({ adminView: true, limit: 100 });
      // Sort lowest stock first
      const sorted = res.items.sort((a, b) => a.stock - b.stock);
      setProducts(sorted);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleStockUpdate = async (id: string, newStock: number) => {
    if (newStock < 0) return;
    try {
      setUpdatingId(id);
      await ProductService.update(id, { stock: newStock });
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock: newStock } : p))
      );
      setSavedId(id);
      setTimeout(() => setSavedId(null), 2000);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to update stock');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Inventory & Warehouse Levels
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time replenishment and threshold monitoring sorted by urgency
          </p>
        </div>

        <button
          onClick={loadInventory}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Stock Counts
        </button>
      </div>

      {loading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Product Details</th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Threshold Status</th>
                  <th className="py-3.5 px-4">Current Units</th>
                  <th className="py-3.5 px-4 text-right">Quick Restock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {products.map((prod) => {
                  const isCritical = prod.stock <= 5;
                  const isWarning = prod.stock > 5 && prod.stock <= 15;

                  return (
                    <tr
                      key={prod.id}
                      className={`hover:bg-slate-50/70 transition ${
                        isCritical ? 'bg-rose-50/30' : isWarning ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 flex items-center gap-3">
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="w-10 h-10 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                        />
                        <span className="font-bold text-slate-900">{prod.name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono">{prod.sku}</td>
                      <td className="py-3.5 px-4">{prod.category?.name || 'General'}</td>
                      <td className="py-3.5 px-4">
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100/80 px-2.5 py-0.5 rounded-full">
                            <AlertTriangle className="w-3 h-3" /> Critical Shortage
                          </span>
                        ) : isWarning ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-full">
                            Low Reserve
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100/60 px-2.5 py-0.5 rounded-full">
                            Adequate ({prod.stock})
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-sm text-slate-900">
                        {prod.stock}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            disabled={updatingId === prod.id}
                            onClick={() => handleStockUpdate(prod.id, prod.stock + 10)}
                            className="px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold text-xs transition"
                          >
                            +10
                          </button>
                          <button
                            disabled={updatingId === prod.id}
                            onClick={() => handleStockUpdate(prod.id, prod.stock + 50)}
                            className="px-2.5 py-1 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold text-xs transition"
                          >
                            +50
                          </button>
                          {savedId === prod.id && (
                            <Check className="w-4 h-4 text-emerald-600 animate-in fade-in" />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
