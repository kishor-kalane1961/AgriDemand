import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import { SimpleBarChart } from '../../components/common/SimpleCharts';
import {
  Users,
  Store,
  ShieldCheck,
  Layers,
  Package,
  Activity,
  ArrowRight,
  Database,
  BrainCircuit,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { shops, products, orders, crops, datasets } = useData();
  const navigate = useNavigate();

  const pendingVerificationCount = shops.filter((s) => s.verificationStatus === 'PENDING').length;
  const verifiedShopsCount = shops.filter((s) => s.verificationStatus === 'VERIFIED').length;
  const totalPlatformVolume = orders.reduce((acc, o) => acc + o.totalAmount, 0);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-md border border-sky-800/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-sky-900/80 text-sky-300 border border-sky-700">
              State Agriculture Operations Center &bull; Live Telemetry
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1">
              AgriDemand AI Platform Command
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Centralized oversight of registered farmers, verified agricultural input retailers, cross-mandi order transactions, and predictive ML training datasets.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/admin/shop-verification"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold text-xs shadow transition-all"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verify Shops ({pendingVerificationCount})</span>
            </Link>
            <Link
              to="/admin/datasets"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow transition-colors"
            >
              <Database className="w-4 h-4" />
              <span>ML Pipeline Datasets</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 6 Admin KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Farmers"
          value="1,420"
          icon={Users}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
          trend="up"
          change="+12.4%"
          description="Cultivators registered"
          onClick={() => navigate('/admin/farmers')}
        />

        <StatCard
          title="Total Shops"
          value={shops.length}
          icon={Store}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
          description={`${verifiedShopsCount} verified dealers`}
          onClick={() => navigate('/admin/shops')}
        />

        <StatCard
          title="Pending Audits"
          value={pendingVerificationCount}
          icon={ShieldCheck}
          iconColor="text-rose-600"
          iconBg="bg-rose-50"
          trend={pendingVerificationCount > 0 ? 'down' : 'neutral'}
          change={pendingVerificationCount > 0 ? 'Needs Review' : 'All clear'}
          description="License verification queue"
          onClick={() => navigate('/admin/shop-verification')}
        />

        <StatCard
          title="Total Catalog SKUs"
          value={products.length}
          icon={Layers}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
          description="Across all partner shops"
          onClick={() => navigate('/admin/products')}
        />

        <StatCard
          title="Total Orders"
          value={orders.length}
          icon={Package}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          description={`₹${(totalPlatformVolume / 1000).toFixed(0)}k volume`}
          onClick={() => navigate('/admin/orders')}
        />

        <StatCard
          title="Platform Activity"
          value="98.4%"
          icon={Activity}
          iconColor="text-teal-600"
          iconBg="bg-teal-50"
          trend="up"
          change="Healthy"
          description="Telemetry sync rate"
        />
      </div>

      {/* Two Columns: Regional Crop Sowing Trends + Platform Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Crop Acreage Distribution */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Registered Crop Acreage by Type</h2>
              <p className="text-xs text-slate-500">Primary driver for regional seed & fertilizer demand calculations</p>
            </div>
            <Link
              to="/admin/analytics"
              className="text-xs font-semibold text-sky-700 hover:text-sky-800 flex items-center gap-1"
            >
              <span>Platform Analytics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <SimpleBarChart
            items={[
              { label: 'Soybean (JS-335 / KDS-726)', value: 8420, color: 'bg-emerald-600' },
              { label: 'Bt Cotton (Bollgard II)', value: 5180, color: 'bg-teal-600' },
              { label: 'Wheat (GW-322 / Lokwan Rabi)', value: 3450, color: 'bg-blue-600' },
              { label: 'Paddy / Rice (Indrayani)', value: 2190, color: 'bg-amber-600' },
              { label: 'Maize / Corn', value: 1640, color: 'bg-purple-600' },
            ]}
            unit="acres"
          />
        </div>

        {/* Right: Verification Action Callout & Pending Shops */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Dealer Verification Queue</h2>
              <Link
                to="/admin/shop-verification"
                className="text-xs font-semibold text-amber-700 hover:text-amber-800"
              >
                Review All &rarr;
              </Link>
            </div>

            {pendingVerificationCount === 0 ? (
              <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl text-xs flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>All partner dealers have been authenticated against state license records.</span>
              </div>
            ) : (
              <div className="space-y-3">
                {shops.filter((s) => s.verificationStatus === 'PENDING').map((shop) => (
                  <div
                    key={shop.id}
                    className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <h3 className="font-bold text-slate-900">{shop.name}</h3>
                      <div className="text-slate-600 font-mono text-[11px]">License: {shop.licenseNumber}</div>
                      <div className="text-slate-500 text-[11px]">{shop.location}</div>
                    </div>

                    <Link
                      to="/admin/shop-verification"
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition-colors shrink-0"
                    >
                      Audit & Verify
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ML Pipeline Datasets Snapshot */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">ML Training Datasets</h3>
              <Link to="/admin/datasets" className="text-xs font-semibold text-sky-700 hover:text-sky-800">
                Manage Datasets &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {datasets.slice(0, 3).map((ds) => (
                <div key={ds.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900">{ds.name}</div>
                    <div className="text-[11px] text-slate-400">{ds.recordsCount.toLocaleString()} records &bull; {ds.version}</div>
                  </div>
                  <Badge variant="success" size="sm">Active</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
