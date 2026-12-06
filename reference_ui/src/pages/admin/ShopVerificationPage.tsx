import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  Building,
  User,
  Phone,
  MapPin,
  Clock
} from 'lucide-react';

export const ShopVerificationPage: React.FC = () => {
  const { shops, verifyShop } = useData();

  const [confirmModal, setConfirmModal] = useState<{
    shopId: string;
    action: 'VERIFIED' | 'REJECTED';
    shopName: string;
  } | null>(null);

  const [rejectReason, setRejectReason] = useState('');

  const pendingShops = shops.filter((s) => s.verificationStatus === 'PENDING');
  const verifiedShops = shops.filter((s) => s.verificationStatus === 'VERIFIED');

  const handleExecuteAction = () => {
    if (confirmModal) {
      verifyShop(confirmModal.shopId, confirmModal.action, rejectReason);
      setConfirmModal(null);
      setRejectReason('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-600" />
          <h1 className="text-2xl font-bold text-slate-900">Agri Dealer License Verification Queue</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Audit government dealer licenses, state pesticide sale permits, and APMC market registrations before authorizing public catalogue access.
        </p>
      </div>

      {/* Pending Audits Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Pending Applications ({pendingShops.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">Require manual authority sign-off</span>
        </div>

        {pendingShops.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">Verification Queue Clear!</h3>
            <p className="text-xs text-slate-500">All registered agricultural shops have been audited and verified.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pendingShops.map((shop) => (
              <div
                key={shop.id}
                className="bg-white rounded-3xl border-2 border-amber-200 p-6 sm:p-8 shadow-sm space-y-6"
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 uppercase tracking-wider">
                        Pending Verification
                      </span>
                      <span className="text-xs text-slate-400">Registered on: {shop.registrationDate}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{shop.name}</h3>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Declared License #</span>
                    <span className="font-mono text-sm font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200 inline-block">
                      {shop.licenseNumber}
                    </span>
                  </div>
                </div>

                {/* Information Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 font-semibold block flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span>Proprietor Details</span>
                    </span>
                    <div className="font-bold text-slate-900 text-sm">{shop.owner}</div>
                    <div className="text-slate-500 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" />
                      <span>{shop.phone}</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 font-semibold block flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>Commercial Location</span>
                    </span>
                    <div className="font-bold text-slate-900 text-sm">{shop.location}</div>
                    <div className="text-slate-500">APMC Market Complex</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="text-slate-400 font-semibold block flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span>Submitted Documents</span>
                    </span>
                    <div className="text-emerald-700 font-medium">✓ Fertilizer Dealer Form A2</div>
                    <div className="text-emerald-700 font-medium">✓ Seed Sale License (Mahabeej)</div>
                  </div>
                </div>

                {/* Audit Actions */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                  <button
                    onClick={() =>
                      setConfirmModal({
                        shopId: shop.id,
                        action: 'REJECTED',
                        shopName: shop.name
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 font-bold text-xs transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject Application</span>
                  </button>

                  <button
                    onClick={() =>
                      setConfirmModal({
                        shopId: shop.id,
                        action: 'VERIFIED',
                        shopName: shop.name
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve & Verify Dealer</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Verified Partner Establishments */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Authorized Partner Dealers ({verifiedShops.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Shop Name</th>
                <th className="py-3 px-4 font-semibold">Proprietor</th>
                <th className="py-3 px-4 font-semibold">License #</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {verifiedShops.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-bold text-slate-900">{s.name}</td>
                  <td className="py-3 px-4 text-slate-700">{s.owner}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">{s.licenseNumber}</td>
                  <td className="py-3 px-4 text-slate-600">{s.location}</td>
                  <td className="py-3 px-4">
                    <Badge variant="success" size="sm">VERIFIED DEALER</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Dialog Modal */}
      <Modal
        isOpen={confirmModal !== null}
        onClose={() => setConfirmModal(null)}
        title={confirmModal?.action === 'VERIFIED' ? 'Confirm Dealer Approval' : 'Confirm Application Rejection'}
        maxWidth="md"
      >
        {confirmModal && (
          <div className="space-y-4 text-xs">
            <div className={`p-4 rounded-xl text-xs leading-relaxed ${
              confirmModal.action === 'VERIFIED'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-rose-50 text-rose-900 border border-rose-200'
            }`}>
              {confirmModal.action === 'VERIFIED' ? (
                <>
                  You are about to authenticate <strong>{confirmModal.shopName}</strong> as an authorized seed & fertilizer dealer. This will enable their public product catalog on the farmer marketplace.
                </>
              ) : (
                <>
                  You are rejecting the registration application for <strong>{confirmModal.shopName}</strong>. Please provide a reason for the dealer.
                </>
              )}
            </div>

            {confirmModal.action === 'REJECTED' && (
              <div>
                <label className="block font-medium text-slate-700 mb-1">Reason for Rejection / Audit Feedback *</label>
                <textarea
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Fertilizer license expired or missing APMC registration document..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteAction}
                className={`px-5 py-2 rounded-xl font-bold text-white shadow-sm transition-colors ${
                  confirmModal.action === 'VERIFIED'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {confirmModal.action === 'VERIFIED' ? 'Approve Dealer' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
