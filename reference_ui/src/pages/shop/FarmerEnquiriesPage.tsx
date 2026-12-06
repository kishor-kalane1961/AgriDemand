import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Enquiry } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  MessageSquare,
  Phone,
  Send,
  ShoppingCart,
  CheckCircle2,
  Clock,
  ArrowRight
} from 'lucide-react';

export const FarmerEnquiriesPage: React.FC = () => {
  const { enquiries, respondToEnquiry, convertEnquiryToOrder } = useData();

  const [respondEnquiry, setRespondEnquiry] = useState<Enquiry | null>(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [viewEnquiry, setViewEnquiry] = useState<Enquiry | null>(null);

  const handleOpenRespond = (enq: Enquiry) => {
    setRespondEnquiry(enq);
    setReplyMessage('Namaste! Yes, this lot is certified and ready for pickup from our counter tomorrow.');
  };

  const handleSendResponse = (e: React.FormEvent) => {
    e.preventDefault();
    if (respondEnquiry) {
      respondToEnquiry(respondEnquiry.id, replyMessage);
      setRespondEnquiry(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Farmer Inquiries & Direct Leads</h1>
        <p className="text-xs text-slate-500">
          Inbound product availability questions from local cultivators. Convert interest directly to confirmed orders.
        </p>
      </div>

      {/* Enquiries Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Enquiry ID</th>
                <th className="py-3 px-4 font-semibold">Farmer</th>
                <th className="py-3 px-4 font-semibold">Product</th>
                <th className="py-3 px-4 font-semibold">Quantity</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Inquiry Message</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((enq) => (
                <tr key={enq.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{enq.id}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{enq.farmerName}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>{enq.farmerPhone}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{enq.productName}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-700 font-mono">
                    {enq.quantity} {enq.unit}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{enq.date}</td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                    {enq.message}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge
                      variant={
                        enq.status === 'Converted to Order' ? 'success' :
                        enq.status === 'Responded' ? 'info' : 'warning'
                      }
                      size="sm"
                    >
                      {enq.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setViewEnquiry(enq)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                      >
                        View
                      </button>

                      {enq.status !== 'Converted to Order' && (
                        <>
                          <button
                            onClick={() => handleOpenRespond(enq)}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 font-bold transition-colors"
                          >
                            Respond
                          </button>

                          <button
                            onClick={() => convertEnquiryToOrder(enq.id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors inline-flex items-center gap-1"
                          >
                            <ShoppingCart className="w-3 h-3" />
                            <span>Convert to Order</span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Respond Modal */}
      <Modal
        isOpen={respondEnquiry !== null}
        onClose={() => setRespondEnquiry(null)}
        title="Reply to Farmer Inquiry"
        subtitle={respondEnquiry ? `Replying to ${respondEnquiry.farmerName} regarding ${respondEnquiry.productName}` : undefined}
      >
        {respondEnquiry && (
          <form onSubmit={handleSendResponse} className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-700">Farmer's Question:</span>
              <p className="text-slate-600 mt-1 italic">"{respondEnquiry.message}"</p>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Your Store Response *</label>
              <textarea
                rows={4}
                required
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRespondEnquiry(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Response</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={viewEnquiry !== null}
        onClose={() => setViewEnquiry(null)}
        title="Inquiry Details"
        subtitle={viewEnquiry?.id}
      >
        {viewEnquiry && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400">Farmer:</span>
                <div className="font-bold text-slate-900">{viewEnquiry.farmerName}</div>
                <div className="text-slate-500">{viewEnquiry.farmerPhone}</div>
              </div>
              <div>
                <span className="text-slate-400">Product & Qty:</span>
                <div className="font-bold text-slate-900">{viewEnquiry.productName}</div>
                <div className="font-mono text-emerald-700 font-semibold">{viewEnquiry.quantity} {viewEnquiry.unit}</div>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
              <span className="font-bold text-slate-800">Message from Farmer:</span>
              <p className="text-slate-600 leading-relaxed">{viewEnquiry.message}</p>
            </div>

            {viewEnquiry.responseMessage && (
              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-1">
                <span className="font-bold text-emerald-900">Your Store's Response:</span>
                <p className="text-emerald-800 leading-relaxed">{viewEnquiry.responseMessage}</p>
                <div className="text-[10px] text-emerald-600 mt-1">Delivered: {viewEnquiry.responseDate}</div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewEnquiry(null)}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl font-bold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
