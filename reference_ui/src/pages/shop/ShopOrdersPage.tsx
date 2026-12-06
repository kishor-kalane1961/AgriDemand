import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Order, OrderStatus } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { InvoiceView } from '../../components/shared/InvoiceView';
import { SAMPLE_INVOICE } from '../../data/mockData';
import {
  Package,
  Receipt,
  Phone,
  RefreshCw,
  Clock,
  CheckCircle2,
  Filter
} from 'lucide-react';

export const ShopOrdersPage: React.FC = () => {
  const { orders, updateOrderStatus } = useData();

  const [activeTab, setActiveTab] = useState<string>('All');
  const [statusModalOrder, setStatusModalOrder] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState<OrderStatus>('Processing');
  const [invoiceModalOrder, setInvoiceModalOrder] = useState<Order | null>(null);

  const tabs: Array<'All' | OrderStatus> = [
    'All',
    'Pending',
    'Confirmed',
    'Processing',
    'Ready',
    'Completed',
    'Cancelled'
  ];

  const filteredOrders = orders.filter((o) => {
    if (activeTab === 'All') return true;
    return o.status === activeTab;
  });

  const handleOpenStatusModal = (ord: Order) => {
    setStatusModalOrder(ord);
    setNewStatus(ord.status);
  };

  const handleSaveStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (statusModalOrder) {
      updateOrderStatus(statusModalOrder.id, newStatus);
      setStatusModalOrder(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Shop Order Management</h1>
        <p className="text-xs text-slate-500">
          Process customer orders, update delivery milestones, and generate GST agricultural invoices.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
              activeTab === tab
                ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Orders Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Order ID</th>
                <th className="py-3 px-4 font-semibold">Farmer Customer</th>
                <th className="py-3 px-4 font-semibold">Ordered Products</th>
                <th className="py-3 px-4 font-semibold">Total Amount</th>
                <th className="py-3 px-4 font-semibold">Order Date</th>
                <th className="py-3 px-4 font-semibold">Delivery Type</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{ord.orderNumber}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{ord.farmerName}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>{ord.farmerPhone}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-xs">
                    {ord.items.map((it) => `${it.productName} (${it.quantity} ${it.unit})`).join(', ')}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 text-sm">
                    ₹{ord.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-mono">{ord.orderDate}</td>
                  <td className="py-3.5 px-4 text-slate-600">{ord.deliveryType}</td>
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
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenStatusModal(ord)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-bold transition-colors"
                      >
                        Update Status
                      </button>

                      <button
                        onClick={() => setInvoiceModalOrder(ord)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition-colors inline-flex items-center gap-1"
                      >
                        <Receipt className="w-3 h-3 text-slate-500" />
                        <span>Invoice</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Status Modal */}
      <Modal
        isOpen={statusModalOrder !== null}
        onClose={() => setStatusModalOrder(null)}
        title="Update Order Fulfillment Status"
        subtitle={statusModalOrder ? `Order: ${statusModalOrder.orderNumber}` : undefined}
      >
        {statusModalOrder && (
          <form onSubmit={handleSaveStatus} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div className="font-bold text-slate-900">{statusModalOrder.farmerName}</div>
              <div className="text-slate-600">
                {statusModalOrder.items.map((it) => `${it.productName} (${it.quantity})`).join(', ')}
              </div>
              <div className="text-slate-500 text-[11px]">
                Current Status: <strong>{statusModalOrder.status}</strong>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Select New Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="Pending">Pending (Awaiting Confirmation)</option>
                <option value="Confirmed">Confirmed (Stock Allocated)</option>
                <option value="Processing">Processing (Packing & QR Tagging)</option>
                <option value="Ready">Ready (Ready for Pickup / Out for Delivery)</option>
                <option value="Completed">Completed (Handed Over / Paid)</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStatusModalOrder(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
              >
                Save New Status
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Invoice Modal */}
      <Modal
        isOpen={invoiceModalOrder !== null}
        onClose={() => setInvoiceModalOrder(null)}
        title="Tax Invoice"
        maxWidth="3xl"
      >
        {invoiceModalOrder && (
          <InvoiceView
            invoice={{
              ...SAMPLE_INVOICE,
              orderId: invoiceModalOrder.id,
              orderNumber: invoiceModalOrder.orderNumber,
              farmerName: invoiceModalOrder.farmerName,
              farmerPhone: invoiceModalOrder.farmerPhone,
              farmerAddress: invoiceModalOrder.deliveryAddress,
              date: invoiceModalOrder.orderDate,
              grandTotal: invoiceModalOrder.totalAmount,
              subTotal: invoiceModalOrder.totalAmount,
              items: invoiceModalOrder.items.map((it) => ({
                name: it.productName,
                hsn: '3105',
                qty: it.quantity,
                unit: it.unit,
                rate: it.unitPrice,
                amount: it.totalPrice
              }))
            }}
          />
        )}
      </Modal>
    </div>
  );
};
