import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { OrderTimeline } from '../../components/shared/OrderTimeline';
import { InvoiceView } from '../../components/shared/InvoiceView';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import {
  ArrowLeft,
  Store,
  MapPin,
  Receipt,
  Phone,
  Package,
  Calendar,
  CreditCard
} from 'lucide-react';
import { SAMPLE_INVOICE } from '../../data/mockData';

export const OrderTrackingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { orders } = useData();

  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  const order = orders.find((o) => o.id === id) || orders[0];

  const invoiceData = {
    ...SAMPLE_INVOICE,
    orderId: order.id,
    orderNumber: order.orderNumber,
    farmerName: order.farmerName,
    farmerPhone: order.farmerPhone,
    farmerAddress: order.deliveryAddress,
    shopName: order.shopName,
    date: order.orderDate,
    grandTotal: order.totalAmount,
    subTotal: order.totalAmount,
    items: order.items.map((it) => ({
      name: it.productName,
      hsn: '3105',
      qty: it.quantity,
      unit: it.unit,
      rate: it.unitPrice,
      amount: it.totalPrice
    }))
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate('/farmer/orders')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to My Orders</span>
      </button>

      {/* Visual Tracking Stepper */}
      <OrderTimeline
        steps={order.trackingSteps}
        deliveryType={order.deliveryType}
        orderNumber={order.orderNumber}
      />

      {/* Order Itemized Summary Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order Summary</span>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">{order.orderNumber}</h2>
          </div>

          <button
            onClick={() => setIsInvoiceOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors"
          >
            <Receipt className="w-4 h-4 text-emerald-600" />
            <span>View Tax Invoice</span>
          </button>
        </div>

        {/* Ordered items list */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Purchased Items</h3>
          <div className="divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{item.productName}</div>
                  <div className="text-slate-500">
                    Quantity: {item.quantity} {item.unit} &bull; Rate: ₹{item.unitPrice.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="font-mono font-bold text-emerald-800 text-sm">
                  ₹{item.totalPrice.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="font-bold text-slate-900 block flex items-center gap-1.5">
              <Store className="w-4 h-4 text-emerald-600" />
              <span>Dealer Information</span>
            </span>
            <div className="text-slate-800 font-semibold">{order.shopName}</div>
            <div className="text-slate-500">APMC Mandi Yard, Baramati, Pune</div>
            <div className="text-slate-500 flex items-center gap-1 mt-1">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>+91 94230 11223</span>
            </div>
          </div>

          <div className="space-y-2 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="font-bold text-slate-900 block flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-600" />
              <span>Payment & Destination</span>
            </span>
            <div className="flex justify-between text-slate-600">
              <span>Payment Method:</span>
              <span className="font-semibold text-slate-800">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Payment Status:</span>
              <span className="font-semibold text-emerald-700">{order.paymentStatus}</span>
            </div>
            <div className="pt-1 text-[11px] text-slate-500 truncate">
              <strong>Address:</strong> {order.deliveryAddress}
            </div>
          </div>
        </div>

        {/* Total Banner */}
        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex justify-between items-center text-sm font-bold text-slate-900">
          <span>Total Order Value:</span>
          <span className="font-mono text-xl text-emerald-800">
            ₹{order.totalAmount.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Invoice Modal */}
      <Modal
        isOpen={isInvoiceOpen}
        onClose={() => setIsInvoiceOpen(false)}
        title="Tax Invoice"
        maxWidth="3xl"
      >
        <InvoiceView invoice={invoiceData} />
      </Modal>
    </div>
  );
};
