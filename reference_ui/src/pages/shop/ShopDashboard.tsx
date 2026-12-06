import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  DemandComparisonChart,
  SimpleBarChart
} from '../../components/common/SimpleCharts';
import {
  Store,
  Layers,
  Boxes,
  AlertTriangle,
  Clock,
  TrendingUp,
  BarChart3,
  Sparkles,
  ArrowRight,
  Package,
  Plus,
  CheckCircle2,
  Users
} from 'lucide-react';

export const ShopDashboard: React.FC = () => {
  const { user } = useAuth();
  const { products, orders, enquiries, forecasts, recommendations } = useData();
  const navigate = useNavigate();

  const totalStockValue = products.reduce((acc, p) => acc + p.price * p.availableQuantity, 0);
  const lowStockItems = products.filter((p) => p.status === 'Low Stock' || p.status === 'Out of Stock');
  const pendingOrders = orders.filter((o) => o.status === 'Pending');
  const monthlySales = 486500; // Simulated monthly retail volume

  const topDemandedProduct = forecasts[0];

  return (
    <div className="space-y-8">
      {/* Top Banner with Verification Status */}
      <div className="bg-gradient-to-r from-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-emerald-900 text-emerald-300 border border-emerald-700">
                Dealer ID: {user?.shopProfile?.licenseNumber || 'MH/PUN/AGR/2021/8849'}
              </span>
              <Badge
                variant={user?.shopProfile?.verificationStatus === 'PENDING' ? 'warning' : 'success'}
                size="sm"
              >
                {user?.shopProfile?.verificationStatus || 'VERIFIED DEALER'}
              </Badge>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2 text-white">
              {user?.shopProfile?.shopName || 'Kisan Krishi Seva Kendra'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Proprietor: {user?.name || 'Kishan Rao'} &bull; APMC Market Yard, Baramati
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/shop/products"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Product</span>
            </Link>
            <Link
              to="/shop/forecast"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-600/90 hover:bg-purple-600 text-white font-semibold text-xs shadow transition-colors"
            >
              <BarChart3 className="w-4 h-4" />
              <span>ML Demand Forecast</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 6 Dashboard KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Products"
          value={products.length}
          icon={Layers}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
          description="Active catalog SKUs"
          onClick={() => navigate('/shop/products')}
        />

        <StatCard
          title="Stock Value"
          value={`₹${(totalStockValue / 100000).toFixed(1)}L`}
          icon={Boxes}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
          description="Warehouse & counter inventory"
          onClick={() => navigate('/shop/inventory')}
        />

        <StatCard
          title="Low Stock Items"
          value={lowStockItems.length}
          icon={AlertTriangle}
          iconColor="text-rose-600"
          iconBg="bg-rose-50"
          trend="down"
          change="Action required"
          onClick={() => navigate('/shop/low-stock')}
        />

        <StatCard
          title="Pending Orders"
          value={pendingOrders.length}
          icon={Package}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
          description="Awaiting shop dispatch"
          onClick={() => navigate('/shop/orders')}
        />

        <StatCard
          title="Monthly Sales"
          value={`₹${(monthlySales / 100000).toFixed(1)}L`}
          icon={TrendingUp}
          iconColor="text-teal-600"
          iconBg="bg-teal-50"
          trend="up"
          change="+18.4%"
          onClick={() => navigate('/shop/sales')}
        />

        <StatCard
          title="Demand Index"
          value="+42.5%"
          icon={Sparkles}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          description="Early crop signal surge"
          onClick={() => navigate('/shop/forecast')}
        />
      </div>

      {/* ML Forecast Primary Visual */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-purple-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Flagship Machine Learning Intelligence</span>
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              Soybean Seed (JS-335) Demand Forecast vs Historical Sales
            </h2>
          </div>

          <Link
            to="/shop/forecast"
            className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 hover:text-purple-800 bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-200 transition-colors"
          >
            <span>Open Multi-Product Forecast Studio</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <DemandComparisonChart data={[]} productName="Soybean Seeds JS-335 Certified" />
      </div>

      {/* Two-Column Layout: AI Recommendations + Sales Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Proactive AI Inventory Recommendations */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">AI Inventory Recommendations</h3>
              <p className="text-xs text-slate-500">Early signals from 184 registered farmers in 15km radius</p>
            </div>
            <Link
              to="/shop/ai-recommendations"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <span>View All Alerts ({recommendations.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recommendations.slice(0, 3).map((rec) => (
              <div
                key={rec.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 hover:border-emerald-400 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        rec.type === 'HIGH_DEMAND' ? 'bg-purple-100 text-purple-800' :
                        rec.type === 'RESTOCK' ? 'bg-rose-100 text-rose-800' :
                        rec.type === 'EXPIRY_RISK' ? 'bg-amber-100 text-amber-800' :
                        'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {rec.badge}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1.5">{rec.title}</h4>
                  </div>
                  <span className="text-[11px] font-mono text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                    {rec.confidencePct}% Accuracy
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {rec.reason}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                  <span className="font-semibold text-slate-700 truncate max-w-[240px]">
                    Action: {rec.suggestedAction}
                  </span>
                  <Link
                    to="/shop/inventory"
                    className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors shrink-0"
                  >
                    Update Inventory
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Inventory Status & Monthly Performance */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900">Category Sales Breakdown</h3>
            <SimpleBarChart
              items={[
                { label: 'Fertilizers (Urea / DAP / NPK)', value: 245000, color: 'bg-emerald-600' },
                { label: 'Certified Seeds (Soybean / Cotton)', value: 168000, color: 'bg-teal-600' },
                { label: 'Pesticides & Fungicides (Confidor / Saaf)', value: 58000, color: 'bg-blue-600' },
                { label: 'Equipment & Sprayers', value: 15500, color: 'bg-amber-600' },
              ]}
              unit="₹"
            />
          </div>

          {/* Low Stock Quick Glance */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Immediate Restock Queue</h3>
              <Link to="/shop/low-stock" className="text-xs font-semibold text-rose-600 hover:text-rose-700">
                View Low Stock &rarr;
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {lowStockItems.slice(0, 3).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-slate-500">
                      Current: <strong className="text-rose-600 font-mono">{item.availableQuantity} {item.unit}</strong> (Min: {item.minStockThreshold})
                    </div>
                  </div>
                  <Link
                    to="/shop/low-stock"
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold hover:bg-rose-100 transition-colors"
                  >
                    Restock
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
