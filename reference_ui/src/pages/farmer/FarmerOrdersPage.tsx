import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { OrderStatus } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Package, Store, Clock, ChevronRight, ShoppingBag } from 'lucide-react';

export const FarmerOrdersPage: React.FC = () => {
  const { orders } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [filterStatus, setFilterStatus] = useState<string>('All');

  const farmerOrders = orders.filter(
    (o) => o.farmerId === user?.id || user?.role === 'FARMER'
  );

  const filteredOrders = farmerOrders.filter((o) => {
    if (filterStatus === 'All') return true;
    return o.status === filterStatus;
  });

  const statuses: Array<'All' | OrderStatus> = [
    'All',
    'Pending',
    'Confirmed',
    'Processing',
    'Ready',
    'Completed',
    'Cancelled'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Orders & Dispatches</h1>
          <p className="text-xs text-slate-500">
            Real-time status updates and delivery tracking for booked agricultural inputs.
          </p>
        </div>

        <Link
          to="/farmer/products"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Browse Marketplace</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {statuses.map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3.5 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
              filterStatus === status
                ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Orders Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Package className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-700">No Orders Found</h3>
            <p className="text-xs text-slate-500">No orders matching the selected filter status.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                  <th className="py-3 px-4 font-semibold">Order ID</th>
                  <th className="py-3 px-4 font-semibold">Items</th>
                  <th className="py-3 px-4 font-semibold">Agri Shop</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Delivery Type</th>
                  <th className="py-3 px-4 font-semibold">Amount</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    onClick={() => navigate(`/farmer/orders/${ord.id}`)}
                    className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{ord.orderNumber}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">
                      {ord.items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-slate-400" />
                        <span>{ord.shopName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">{ord.orderDate}</td>
                    <td className="py-3.5 px-4 text-slate-600">{ord.deliveryType}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-700 text-sm">
                      ₹{ord.totalAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge
                        variant={
                          ord.status === 'Completed' ? 'success' :
                          ord.status === 'Processing' ? 'info' :
                          ord.status === 'Ready' ? 'purple' :
                          ord.status === 'Cancelled' ? 'danger' : 'warning'
                        }
                        size="sm"
                      >
                        {ord.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800">
                        <span>Track</span>
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
