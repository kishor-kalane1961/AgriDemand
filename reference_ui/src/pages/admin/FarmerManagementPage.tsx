import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import { Users, Phone, MapPin, Sprout, Search, Shield, CheckCircle2, XCircle } from 'lucide-react';

export const FarmerManagementPage: React.FC = () => {
  const { crops, orders } = useData();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState<any | null>(null);

  // Mock farmer records
  const [farmersList, setFarmersList] = useState([
    {
      id: 'FARM-001',
      name: 'Ramesh Patel',
      mobile: '+91 98220 45678',
      location: 'Malegaon Budruk, Baramati, Pune',
      farmSize: '12.5 Acres',
      soil: 'Black Soil (Regur)',
      registeredCrops: ['Soybean (6.0 ac)', 'Bt Cotton (4.5 ac)', 'Wheat (2.0 ac)'],
      totalOrders: 2,
      status: 'Active'
    },
    {
      id: 'FARM-002',
      name: 'Dnyaneshwar Shinde',
      mobile: '+91 97654 33221',
      location: 'Kashti, Daund, Pune',
      farmSize: '8.0 Acres',
      soil: 'Alluvial Soil',
      registeredCrops: ['Soybean (5.0 ac)', 'Urea Basal (3.0 ac)'],
      totalOrders: 1,
      status: 'Active'
    },
    {
      id: 'FARM-003',
      name: 'Sanjay Jagtap',
      mobile: '+91 94225 88990',
      location: 'Walchandnagar, Indapur, Pune',
      farmSize: '15.0 Acres',
      soil: 'Black Soil (Regur)',
      registeredCrops: ['Sugarcane (10.0 ac)', 'Wheat (5.0 ac)'],
      totalOrders: 1,
      status: 'Active'
    },
    {
      id: 'FARM-004',
      name: 'Balasaheb Ghadge',
      mobile: '+91 98900 11224',
      location: 'Shirwal, Satara',
      farmSize: '6.5 Acres',
      soil: 'Red & Yellow Soil',
      registeredCrops: ['Bt Cotton (4.0 ac)', 'Vegetables (2.5 ac)'],
      totalOrders: 1,
      status: 'Active'
    }
  ]);

  const toggleStatus = (id: string) => {
    setFarmersList((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const next = f.status === 'Active' ? 'Inactive' : 'Active';
          showToast(`Farmer account status changed to ${next}.`, 'info');
          return { ...f, status: next };
        }
        return f;
      })
    );
  };

  const filtered = farmersList.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.location.toLowerCase().includes(search.toLowerCase()) ||
      f.mobile.includes(search)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Farmer Directory & Landholdings</h1>
        <p className="text-xs text-slate-500">
          State registry of verified agricultural landholders contributing early crop telemetry signals.
        </p>
      </div>

      {/* Search & Stats Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by farmer name, village, or mobile..."
            className="w-full pl-9 pr-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Total Registered: <strong>{farmersList.length} Cultivators</strong>
        </div>
      </div>

      {/* Farmers Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Farmer ID</th>
                <th className="py-3 px-4 font-semibold">Name & Contact</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold">Landholding</th>
                <th className="py-3 px-4 font-semibold">Registered Crops</th>
                <th className="py-3 px-4 font-semibold">Orders</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{f.id}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900">{f.name}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      <span>{f.mobile}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{f.location}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 font-mono">{f.farmSize}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1">
                      {f.registeredCrops.map((c, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-medium"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{f.totalOrders}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={f.status === 'Active' ? 'success' : 'danger'} size="sm">
                      {f.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedFarmer(f)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium"
                      >
                        View
                      </button>

                      <button
                        onClick={() => toggleStatus(f.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                          f.status === 'Active'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {f.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Farmer Details Modal */}
      <Modal
        isOpen={selectedFarmer !== null}
        onClose={() => setSelectedFarmer(null)}
        title="Farmer Profile & Land Records"
        subtitle={selectedFarmer ? `${selectedFarmer.name} (${selectedFarmer.id})` : undefined}
      >
        {selectedFarmer && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400">Mobile Phone:</span>
                <div className="font-bold text-slate-900">{selectedFarmer.mobile}</div>
              </div>
              <div>
                <span className="text-slate-400">Soil Type:</span>
                <div className="font-bold text-slate-900">{selectedFarmer.soil}</div>
              </div>
              <div>
                <span className="text-slate-400">Location:</span>
                <div className="font-bold text-slate-900">{selectedFarmer.location}</div>
              </div>
              <div>
                <span className="text-slate-400">Total Landholding:</span>
                <div className="font-mono font-bold text-emerald-700 text-sm">{selectedFarmer.farmSize}</div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">Registered Kharif/Rabi Crops:</span>
              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-1">
                {selectedFarmer.registeredCrops.map((c: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-emerald-900 font-medium">
                    <Sprout className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedFarmer(null)}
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
