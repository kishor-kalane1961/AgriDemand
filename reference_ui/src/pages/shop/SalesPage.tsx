import React, { useState } from 'react';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { InvoiceView } from '../../components/shared/InvoiceView';
import { SAMPLE_INVOICE } from '../../data/mockData';
import { TrendingUp, Receipt, Calendar, CreditCard, DollarSign } from 'lucide-react';

export const SalesPage: React.FC = () => {
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);

  const salesRecords = [
    {
      invoiceId: 'INV-2026-0894',
      orderId: 'AGRI-ORD-2026-101',
      farmer: 'Ramesh Patel',
      amount: 15450,
      date: '2026-06-19',
      paymentStatus: 'Paid',
      method: 'UPI Instant'
    },
    {
      invoiceId: 'INV-2026-0895',
      orderId: 'AGRI-ORD-2026-102',
      farmer: 'Dnyaneshwar Shinde',
      amount: 1780,
      date: '2026-07-02',
      paymentStatus: 'Pending',
      method: 'Cash on Delivery'
    },
    {
      invoiceId: 'INV-2026-0896',
      orderId: 'AGRI-ORD-2026-103',
      farmer: 'Sanjay Jagtap',
      amount: 1596,
      date: '2026-07-08',
      paymentStatus: 'Paid',
      method: 'Kisan Credit Card'
    },
    {
      invoiceId: 'INV-2026-0897',
      orderId: 'AGRI-ORD-2026-104',
      farmer: 'Balasaheb Ghadge',
      amount: 8640,
      date: '2026-07-10',
      paymentStatus: 'Paid',
      method: 'UPI QR'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Retail Sales & Revenue Audit</h1>
        <p className="text-xs text-slate-500">
          Daily billing, seasonal revenue velocity, and GST sales registers.
        </p>
      </div>

      {/* 4 Sales KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Today's Sales"
          value="₹27,466"
          icon={TrendingUp}
          description="8 retail bills generated"
          trend="up"
          change="+14.2%"
        />

        <StatCard
          title="Weekly Sales"
          value="₹1,84,200"
          icon={TrendingUp}
          iconColor="text-teal-600"
          iconBg="bg-teal-50"
          description="Monsoon sowing intake peak"
          trend="up"
          change="+28.5%"
        />

        <StatCard
          title="Monthly Sales (July)"
          value="₹4,86,500"
          icon={TrendingUp}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
          description="Target: ₹5.50 Lakhs"
          trend="up"
          change="+18.4%"
        />

        <StatCard
          title="Annual Turnover"
          value="₹38.4 Lakhs"
          icon={TrendingUp}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          description="FY 2026-27 YTD"
        />
      </div>

      {/* Sales Transactions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Recent Invoiced Transactions</h2>
          <span className="text-xs text-slate-500">All amounts in INR (₹)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Invoice ID</th>
                <th className="py-3 px-4 font-semibold">Order Ref</th>
                <th className="py-3 px-4 font-semibold">Farmer Customer</th>
                <th className="py-3 px-4 font-semibold">Amount</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Payment Mode</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {salesRecords.map((sale) => (
                <tr key={sale.invoiceId} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{sale.invoiceId}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{sale.orderId}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-900">{sale.farmer}</td>
                  <td className="py-3.5 px-4 font-mono font-extrabold text-emerald-800 text-sm">
                    ₹{sale.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-mono">{sale.date}</td>
                  <td className="py-3.5 px-4 text-slate-600">{sale.method}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={sale.paymentStatus === 'Paid' ? 'success' : 'warning'} size="sm">
                      {sale.paymentStatus}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() =>
                        setSelectedInvoice({
                          ...SAMPLE_INVOICE,
                          invoiceNumber: sale.invoiceId,
                          orderNumber: sale.orderId,
                          farmerName: sale.farmer,
                          grandTotal: sale.amount,
                          subTotal: sale.amount,
                          paymentStatus: sale.paymentStatus as any
                        })
                      }
                      className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 font-bold transition-colors"
                    >
                      View Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Modal */}
      <Modal
        isOpen={selectedInvoice !== null}
        onClose={() => setSelectedInvoice(null)}
        title="Tax Invoice Viewer"
        maxWidth="3xl"
      >
        {selectedInvoice && <InvoiceView invoice={selectedInvoice} />}
      </Modal>
    </div>
  );
};
