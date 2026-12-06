import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Store, ShieldCheck, Phone, MapPin, Search, AlertCircle } from 'lucide-react';

export const ShopManagementPage: React.FC = () => {
  const { shops, toggleShopStatus, verifyShop } = useData();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedShop, setSelectedShop] = useState<any | null>(null);

  const filtered = shops.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.owner.toLowerCase().includes(search.toLowerCase()) ||
      s.location.toLowerCase().includes(search.toLowerCase()) ||
      s.licenseNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Agri Shop & Dealer Directory</h1>
          <p className="text-xs text-slate-500">
            Authorized seed, fertilizer, and pesticide dealers participating in the demand network.
          </p>
        </div>

        <Link
          to="/admin/shop-verification"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-xs shadow transition-all"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Verification Queue</span>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by shop name, owner, license # or location..."
            className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Total Partner Outlets: <strong>{shops.length} Retailers</strong>
        </div>
      </div>

      {/* Shops Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Shop ID</th>
                <th className="py-3 px-4 font-semibold">Enterprise Name</th>
                <th className="py-3 px-4 font-semibold">Proprietor</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold">Agri Dealer License</th>
                <th className="py-3 px-4 font-semibold">Verification</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{s.id}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{s.name}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>{s.phone}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{s.owner}</td>
                  <td className="py-3.5 px-4 text-slate-600">{s.location}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-800 font-semibold">{s.licenseNumber}</td>
                  <td className="py-3.5 px-4">
                    <Badge
                      variant={
                        s.verificationStatus === 'VERIFIED' ? 'success' :
                        s.verificationStatus === 'PENDING' ? 'warning' : 'danger'
                      }
                      size="sm"
                    >
                      {s.verificationStatus}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={s.status === 'Active' ? 'success' : 'danger'} size="sm">
                      {s.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedShop(s)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium"
                      >
                        View
                      </button>

                      {s.verificationStatus === 'PENDING' ? (
                        <button
                          onClick={() => navigate('/admin/shop-verification')}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold transition-colors"
                        >
                          Verify
                        </button>
                      ) : (
                        <button
                          onClick={() => toggleShopStatus(s.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                            s.status === 'Active'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          {s.status === 'Active' ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Shop Modal */}
      <Modal
        isOpen={selectedShop !== null}
        onClose={() => setSelectedShop(null)}
        title="Agri Dealer Profile"
        subtitle={selectedShop?.name}
      >
        {selectedShop && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400">Proprietor:</span>
                <div className="font-bold text-slate-900">{selectedShop.owner}</div>
              </div>
              <div>
                <span className="text-slate-400">Contact:</span>
                <div className="font-bold text-slate-900">{selectedShop.phone}</div>
              </div>
              <div>
                <span className="text-slate-400">Market Yard Location:</span>
                <div className="font-bold text-slate-900">{selectedShop.location}</div>
              </div>
              <div>
                <span className="text-slate-400">License ID:</span>
                <div className="font-mono font-bold text-emerald-700">{selectedShop.licenseNumber}</div>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-slate-400">Govt APMC Verification Status:</span>
                <div className="font-bold text-slate-900 text-sm mt-0.5">{selectedShop.verificationStatus}</div>
              </div>
              <Badge variant={selectedShop.verificationStatus === 'VERIFIED' ? 'success' : 'warning'} size="md">
                {selectedShop.verificationStatus}
              </Badge>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedShop(null)}
                className="px-5 py-2 bg-slate-800 text-white rounded-xl font-bold"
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
