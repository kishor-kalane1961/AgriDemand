import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { ProductCategory } from '../../types';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import {
  FileQuestion,
  Plus,
  Calendar,
  Store,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const MyRequirementsPage: React.FC = () => {
  const { requirements, submitRequirement, categories } = useData();
  const { user } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReqForQuotes, setSelectedReqForQuotes] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    product: 'DAP 18:46:0 Fertilizer',
    category: 'Fertilizers' as ProductCategory,
    requiredQuantity: 10,
    unit: 'bags (50kg)',
    requiredDate: '2026-07-28',
    crop: 'Bt Cotton (Basal dressing)',
    additionalMessage: 'Need genuine brand lot with GST bill for KCC subsidy.'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitRequirement({
      farmerId: user?.id || 'usr-farmer-1',
      farmerName: user?.name || 'Ramesh Patel',
      product: formData.product,
      category: formData.category,
      requiredQuantity: Number(formData.requiredQuantity),
      unit: formData.unit,
      requiredDate: formData.requiredDate,
      crop: formData.crop,
      additionalMessage: formData.additionalMessage
    });
    setIsModalOpen(false);
  };

  const currentQuotesReq = requirements.find((r) => r.id === selectedReqForQuotes);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Broadcast Input Requirements</h1>
          <p className="text-xs text-slate-500">
            Post advance seed and fertilizer quantity needs. Verified local dealers respond with confirmed pricing and arrival dates.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>+ Submit Requirement</span>
        </button>
      </div>

      {/* Requirements Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Req ID</th>
                <th className="py-3 px-4 font-semibold">Product Demanded</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Quantity</th>
                <th className="py-3 px-4 font-semibold">Needed By Date</th>
                <th className="py-3 px-4 font-semibold">Target Crop</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Shop Quotes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requirements.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{req.id}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    <div>{req.product}</div>
                    <div className="text-[11px] text-slate-400 font-normal truncate max-w-xs">{req.additionalMessage}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{req.category}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {req.requiredQuantity} {req.unit}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{req.requiredDate}</td>
                  <td className="py-3.5 px-4 text-emerald-700 font-medium">{req.crop}</td>
                  <td className="py-3.5 px-4">
                    <Badge
                      variant={
                        req.status === 'Fulfilled' ? 'success' :
                        req.status === 'Responded' ? 'info' : 'warning'
                      }
                      size="sm"
                    >
                      {req.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {req.responses.length > 0 ? (
                      <button
                        onClick={() => setSelectedReqForQuotes(req.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"
                      >
                        <span>{req.responses.length} Quote(s)</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">Awaiting quotes</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Requirement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Broadcast New Input Requirement"
        subtitle="This requirement signals demand to all certified agri-dealers within your taluka."
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Product Description *</label>
              <input
                type="text"
                required
                value={formData.product}
                onChange={(e) => setFormData({ ...formData, product: e.target.value })}
                placeholder="e.g. DAP 18:46:0 Fertilizer or Chlorpyrifos 20% EC"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Required Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={formData.requiredQuantity}
                onChange={(e) => setFormData({ ...formData, requiredQuantity: Number(e.target.value) })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Packaging Unit *</label>
              <input
                type="text"
                required
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="e.g. bags (50kg), packets, bottles"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Needed By Date *</label>
              <input
                type="date"
                required
                value={formData.requiredDate}
                onChange={(e) => setFormData({ ...formData, requiredDate: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Target Crop / Purpose *</label>
              <input
                type="text"
                required
                value={formData.crop}
                onChange={(e) => setFormData({ ...formData, crop: e.target.value })}
                placeholder="e.g. Soybean vegetative dressing"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Additional Message for Dealers</label>
            <textarea
              rows={3}
              value={formData.additionalMessage}
              onChange={(e) => setFormData({ ...formData, additionalMessage: e.target.value })}
              placeholder="Specify brand preferences, whether farm delivery is required, etc."
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
            >
              Broadcast Requirement
            </button>
          </div>
        </form>
      </Modal>

      {/* View Quotes Modal */}
      <Modal
        isOpen={selectedReqForQuotes !== null}
        onClose={() => setSelectedReqForQuotes(null)}
        title="Dealer Responses & Quotes"
        subtitle={currentQuotesReq ? `Requirement: ${currentQuotesReq.product}` : undefined}
      >
        {currentQuotesReq && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div className="font-semibold text-slate-800">Your Requirement:</div>
              <div className="text-slate-600">
                {currentQuotesReq.requiredQuantity} {currentQuotesReq.unit} needed by {currentQuotesReq.requiredDate} for {currentQuotesReq.crop}.
              </div>
            </div>

            <div className="space-y-3">
              {currentQuotesReq.responses.map((resp, i) => (
                <div key={i} className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Store className="w-4 h-4 text-emerald-700" />
                      <span>{resp.shopName}</span>
                    </div>
                    <span className="font-mono text-base font-extrabold text-emerald-800">
                      ₹{resp.quotePrice.toLocaleString('en-IN')} / unit
                    </span>
                  </div>

                  <p className="text-slate-700 text-xs">{resp.notes}</p>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-emerald-200/50">
                    <span>Stock Ready by: <strong>{resp.availableDate}</strong></span>
                    <span>Quoted on: {resp.date}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedReqForQuotes(null)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold"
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
