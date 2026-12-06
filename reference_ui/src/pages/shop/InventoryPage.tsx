import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Product, StockStatus } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Boxes,
  AlertTriangle,
  Clock,
  CheckCircle2,
  RefreshCw,
  Search,
  PlusCircle,
  PackageCheck
} from 'lucide-react';

export const InventoryPage: React.FC = () => {
  const { products, updateStock, restockProduct } = useData();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);
  const [newStockQty, setNewStockQty] = useState(0);

  const totalStockCount = products.reduce((acc, p) => acc + p.availableQuantity, 0);
  const lowStockCount = products.filter((p) => p.status === 'Low Stock').length;
  const outOfStockCount = products.filter((p) => p.status === 'Out of Stock').length;
  const expiringSoonCount = products.filter((p) => p.status === 'Expiring Soon').length;

  const handleOpenUpdate = (prod: Product) => {
    setStockModalProduct(prod);
    setNewStockQty(prod.availableQuantity);
  };

  const handleSaveStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (stockModalProduct) {
      updateStock(stockModalProduct.id, newStockQty);
      setStockModalProduct(null);
    }
  };

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Inventory Management</h1>
        <p className="text-xs text-slate-500">
          Live warehouse monitoring, safety stock buffers, and direct quantity adjustments.
        </p>
      </div>

      {/* 4 Inventory Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Stock Units"
          value={totalStockCount}
          icon={Boxes}
          description="Aggregate items across catalog"
        />

        <StatCard
          title="Low Stock"
          value={lowStockCount}
          icon={AlertTriangle}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
          description="Below safety threshold"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStockCount}
          icon={AlertTriangle}
          iconColor="text-rose-600"
          iconBg="bg-rose-50"
          description="Requires supplier booking"
        />

        <StatCard
          title="Expiring Soon"
          value={expiringSoonCount}
          icon={Clock}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          description="Batch shelf-life warning"
        />
      </div>

      {/* Filter and Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product inventory..."
              className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto text-xs">
            {['All', 'In Stock', 'Low Stock', 'Out of Stock', 'Expiring Soon'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
                  filterStatus === st
                    ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-4 font-semibold">Current Stock</th>
                <th className="py-3 px-4 font-semibold">Minimum Safety Stock</th>
                <th className="py-3 px-4 font-semibold">Batch Expiry</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/50">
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
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                    {prod.availableQuantity} {prod.unit}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-500">
                    {prod.minStockThreshold} {prod.unit}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{prod.expiryDate}</td>
                  <td className="py-3.5 px-4">
                    <Badge
                      variant={
                        prod.status === 'In Stock' ? 'success' :
                        prod.status === 'Low Stock' ? 'warning' :
                        prod.status === 'Expiring Soon' ? 'warning' : 'danger'
                      }
                      size="sm"
                    >
                      {prod.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleOpenUpdate(prod)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Update Stock</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Stock Modal */}
      <Modal
        isOpen={stockModalProduct !== null}
        onClose={() => setStockModalProduct(null)}
        title="Update Inventory Quantity"
        subtitle={stockModalProduct ? `${stockModalProduct.name} (${stockModalProduct.unit})` : undefined}
      >
        {stockModalProduct && (
          <form onSubmit={handleSaveStock} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-slate-500">Current Recorded Stock:</span>
                <div className="font-bold text-slate-900 text-sm">{stockModalProduct.availableQuantity} {stockModalProduct.unit}</div>
              </div>
              <div>
                <span className="text-slate-500">Min Safety Buffer:</span>
                <div className="font-bold text-slate-700">{stockModalProduct.minStockThreshold} {stockModalProduct.unit}</div>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">New Available Physical Stock</label>
              <input
                type="number"
                min="0"
                required
                value={newStockQty}
                onChange={(e) => setNewStockQty(Math.max(0, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-base font-bold font-mono"
              />
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <PackageCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Updating this quantity immediately reflects in the farmer marketplace.</span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStockModalProduct(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
              >
                Confirm Inventory Update
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
