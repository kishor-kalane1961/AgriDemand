import React from 'react';
import { Invoice } from '../../types';
import { Printer, Download, Sprout } from 'lucide-react';

interface InvoiceViewProps {
  invoice: Invoice;
  onPrint?: () => void;
}

export const InvoiceView: React.FC<InvoiceViewProps> = ({ invoice, onPrint }) => {
  const handlePrint = () => {
    if (onPrint) onPrint();
    else window.print();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 max-w-3xl mx-auto">
      {/* Header Actions */}
      <div className="flex items-center justify-between pb-6 border-b border-slate-200 no-print">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="font-bold text-slate-800 text-sm">Tax Invoice Preview</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-sm transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>

      {/* Invoice Document Body */}
      <div className="mt-6 space-y-6 text-slate-800">
        <div className="flex flex-wrap justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Agricultural Tax Invoice</span>
            <h2 className="text-xl font-black text-slate-900 mt-0.5">{invoice.shopName}</h2>
            <p className="text-xs text-slate-500 max-w-xs">{invoice.shopAddress}</p>
            <p className="text-xs text-slate-600 mt-1">
              <strong>GSTIN:</strong> {invoice.shopGst} | <strong>Phone:</strong> {invoice.shopPhone}
            </p>
          </div>

          <div className="text-right">
            <div className="text-sm font-bold text-slate-900">{invoice.invoiceNumber}</div>
            <div className="text-xs text-slate-500">Order Ref: {invoice.orderNumber}</div>
            <div className="text-xs text-slate-500">Date: {invoice.date}</div>
            <div className="mt-1">
              <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                STATUS: {invoice.paymentStatus.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Farmer / Billed To Info */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
          <span className="text-xs font-bold text-slate-400 uppercase">Billed To (Farmer):</span>
          <div className="mt-1 text-sm font-bold text-slate-900">{invoice.farmerName}</div>
          <div className="text-xs text-slate-600">{invoice.farmerAddress}</div>
          <div className="text-xs text-slate-500 mt-0.5">Mobile: {invoice.farmerPhone}</div>
        </div>

        {/* Itemized Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-2.5 px-3 font-semibold">#</th>
                <th className="py-2.5 px-3 font-semibold">Item Description</th>
                <th className="py-2.5 px-3 font-semibold">HSN Code</th>
                <th className="py-2.5 px-3 font-semibold text-center">Qty / Unit</th>
                <th className="py-2.5 px-3 font-semibold text-right">Rate (₹)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-2.5 px-3 text-slate-400">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">{item.name}</td>
                  <td className="py-2.5 px-3 text-slate-500">{item.hsn}</td>
                  <td className="py-2.5 px-3 text-center">{item.qty} {item.unit}</td>
                  <td className="py-2.5 px-3 text-right font-mono">₹{item.rate.toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total Summary */}
        <div className="flex justify-end pt-4 border-t border-slate-200">
          <div className="w-64 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Subtotal:</span>
              <span className="font-mono font-medium">₹{invoice.subTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>CGST:</span>
              <span className="font-mono">₹{invoice.cgst.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>SGST:</span>
              <span className="font-mono">₹{invoice.sgst.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total Amount:</span>
              <span className="font-mono text-emerald-700">₹{invoice.grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="pt-6 border-t border-slate-100 text-[11px] text-slate-400 text-center">
          Thank you for choosing certified agricultural inputs through AgriDemand AI.
          Keep this invoice safe for seasonal warranty and subsidy verifications.
        </div>
      </div>
    </div>
  );
};
