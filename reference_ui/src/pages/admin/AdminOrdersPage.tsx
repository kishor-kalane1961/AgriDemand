import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Badge } from '../../components/common/Badge';
import { OrderStatus } from '../../types';
import { Package, Search, Filter, Store, User } from 'lucide-react';

export const AdminOrdersPage: React.FC = () => {
  const { orders } = useData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filteredOrders = orders.filter((o) => {
    const matchSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.farmerName.toLowerCase().includes(search.toLowerCase()) ||
      o.shopName.toLowerCase().includes(search.toLowerCase());

    const matchStatus = statusFilter === 'All' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Order Transactions</h1>
        <p className="text-xs text-slate-500">
          Cross-dealer transaction ledger monitoring input trade volume and fulfillment rates.
        </p>
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, farmer, or dealer..."
            className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto text-xs">
          {['All', 'Pending', 'Confirmed', 'Processing', 'Ready', 'Completed', 'Cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
                statusFilter === st
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Order ID</th>
                <th className="py-3 px-4 font-semibold">Farmer Name</th>
                <th className="py-3 px-4 font-semibold">Fulfilling Shop</th>
                <th className="py-3 px-4 font-semibold">Items</th>
                <th className="py-3 px-4 font-semibold">Total Amount</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Delivery</th>
                <th className="py-3 px-4 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{ord.orderNumber}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-900">{ord.farmerName}</td>
                  <td className="py-3.5 px-4 text-slate-700">{ord.shopName}</td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {ord.items.map((i) => `${i.productName} (x${i.quantity})`).join(', ')}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 text-sm">
                    ₹{ord.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-mono">{ord.orderDate}</td>
                  <td className="py-3.5 px-4 text-slate-600">{ord.deliveryType}</td>
                  <td className="py-3.5 px-4 text-right">
                    <Badge
                      variant={
                        ord.status === 'Completed' ? 'success' :
                        ord.status === 'Processing' ? 'info' :
                        ord.status === 'Ready' ? 'purple' : 'warning'
                      }
                      size="sm"
                    >
                      {ord.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
