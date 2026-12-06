import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Product } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  PackagePlus,
  CheckCircle2,
  Boxes
} from 'lucide-react';

export const LowStockPage: React.FC = () => {
  const { products, restockProduct } = useData();

  const [restockItem, setRestockItem] = useState<Product | null>(null);
  const [restockQty, setRestockQty] = useState(50);

  // Products with availableQuantity <= minStockThreshold
  const lowStockProducts = products.filter(
    (p) => p.availableQuantity <= p.minStockThreshold || p.status === 'Low Stock' || p.status === 'Out of Stock'
  );

  const handleOpenRestock = (prod: Product) => {
    setRestockItem(prod);
    const needed = Math.max(20, prod.minStockThreshold * 3 - prod.availableQuantity);
    setRestockQty(needed);
  };

  const handleConfirmRestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (restockItem) {
      restockProduct(restockItem.id, restockQty);
      setRestockItem(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-600" />
          <h1 className="text-2xl font-bold text-slate-900">Low Stock Alerts & Reordering</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Items below safety stock threshold. Timely reordering prevents customer turnaways during peak sowing.
        </p>
      </div>

      {/* Main Alert Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        {lowStockProducts.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">All Catalog Items Adequately Stocked!</h3>
            <p className="text-xs text-slate-500">No items currently fall below their defined minimum safety thresholds.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-rose-50/50 text-slate-700">
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold">Current Quantity</th>
                  <th className="py-3 px-4 font-semibold">Minimum Quantity</th>
                  <th className="py-3 px-4 font-semibold">Recommended Reorder</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockProducts.map((prod) => {
                  const recommendedReorder = Math.max(30, prod.minStockThreshold * 3 - prod.availableQuantity);

                  return (
                    <tr key={prod.id} className="hover:bg-rose-50/30">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                          <div>
                            <div className="font-bold text-slate-900">{prod.name}</div>
                            <div className="text-[11px] text-slate-400">{prod.category}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono font-extrabold text-rose-600 text-sm">
                          {prod.availableQuantity} {prod.unit}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {prod.minStockThreshold} {prod.unit}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>+{recommendedReorder} {prod.unit}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <Badge
                          variant={prod.availableQuantity === 0 ? 'danger' : 'warning'}
                          size="sm"
                        >
                          {prod.availableQuantity === 0 ? 'Out of Stock' : 'Low Stock'}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenRestock(prod)}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm transition-all"
                        >
                          <PackagePlus className="w-3.5 h-3.5" />
                          <span>Restock</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Restock Modal */}
      <Modal
        isOpen={restockItem !== null}
        onClose={() => setRestockItem(null)}
        title="Restock Agricultural Inventory"
        subtitle={restockItem ? `${restockItem.name}` : undefined}
      >
        {restockItem && (
          <form onSubmit={handleConfirmRestock} className="space-y-4 text-xs">
            <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-900">{restockItem.name}</div>
                <div className="text-slate-600">Current Balance: {restockItem.availableQuantity} {restockItem.unit}</div>
              </div>
              <span className="font-mono text-xs font-bold text-rose-700">
                Min Target: {restockItem.minStockThreshold}
              </span>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Incoming Shipment Quantity to Add ({restockItem.unit}) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={restockQty}
                onChange={(e) => setRestockQty(Math.max(1, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-base"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-slate-600 text-[11px] leading-relaxed">
              New total available stock after arrival will be:{' '}
              <strong className="text-emerald-700 font-mono">
                {restockItem.availableQuantity + restockQty} {restockItem.unit}
              </strong>.
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRestockItem(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
              >
                Confirm Restock
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
