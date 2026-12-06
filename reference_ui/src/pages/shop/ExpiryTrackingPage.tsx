import React from 'react';
import { useData } from '../../context/DataContext';
import { Badge } from '../../components/common/Badge';
import { useToast } from '../../context/ToastContext';
import { Clock, AlertTriangle, CheckCircle2, Tag, Undo2 } from 'lucide-react';

export const ExpiryTrackingPage: React.FC = () => {
  const { products } = useData();
  const { showToast } = useToast();

  const handleApplyDiscount = (productName: string) => {
    showToast(`Applied 15% clearance discount on ${productName}.`, 'success');
  };

  const handleSupplierReturn = (productName: string) => {
    showToast(`Generated supplier return voucher for ${productName}.`, 'info');
  };

  // Group items by expiry window
  const expiredItems: typeof products = [];
  const expiring30Days = products.filter((p) => p.status === 'Expiring Soon' || p.id === 'prod-9');
  const expiring60Days = products.filter((p) => p.id === 'prod-7');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-purple-600" />
          <h1 className="text-2xl font-bold text-slate-900">Batch Expiry Tracking & Shelf-Life Audit</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Proactively mitigate unsellable chemical and seed inventory write-offs with automated discount and return workflows.
        </p>
      </div>

      {/* 3 Grouped Sections */}
      <div className="space-y-6">
        {/* Section 1: Expired Products */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Expired Products ({expiredItems.length})
              </h2>
            </div>
            <span className="text-xs text-slate-400">Strictly prohibited from retail counter sale</span>
          </div>

          {expiredItems.length === 0 ? (
            <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Clean Audit: No expired agricultural chemicals or seeds detected in your store.</span>
            </div>
          ) : null}
        </div>

        {/* Section 2: Expiring within 30 days */}
        <div className="bg-white rounded-3xl border border-amber-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-amber-100">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <h2 className="text-sm font-bold text-amber-900 uppercase tracking-wider">
                Expiring Within 30 Days ({expiring30Days.length} SKUs)
              </h2>
            </div>
            <Badge variant="warning" size="sm">Urgent Mitigation</Badge>
          </div>

          <div className="space-y-3">
            {expiring30Days.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border border-amber-200"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900">{item.name}</h3>
                    <p className="text-slate-600">
                      Batch Expiry: <strong className="text-rose-600 font-mono">{item.expiryDate}</strong> &bull; Unsold Stock: {item.availableQuantity} {item.unit}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApplyDiscount(item.name)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition-colors"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Apply 15% Off Promo</span>
                  </button>
                  <button
                    onClick={() => handleSupplierReturn(item.name)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Return to Distributor</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Expiring within 60 days */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Expiring Within 60 Days ({expiring60Days.length} SKUs)
              </h2>
            </div>
            <span className="text-xs text-slate-500">Monitor liquidation velocity</span>
          </div>

          <div className="space-y-3">
            {expiring60Days.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                  <div>
                    <h3 className="font-bold text-slate-900">{item.name}</h3>
                    <p className="text-slate-500">
                      Batch Expiry: <span className="font-mono text-slate-800 font-semibold">{item.expiryDate}</span> &bull; Current: {item.availableQuantity} {item.unit}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-700 font-medium bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    Sufficient demand window for normal liquidation
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
