import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  Sprout,
  ShoppingBag,
  FileQuestion,
  Package,
  Sparkles,
  ArrowRight,
  Calendar,
  MapPin,
  TrendingUp,
  Store,
  Clock,
  Plus
} from 'lucide-react';

export const FarmerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { crops, products, orders, requirements, recommendations } = useData();
  const navigate = useNavigate();

  const farmerOrders = orders.filter((o) => o.farmerId === user?.id || user?.role === 'FARMER');
  const activeOrdersCount = farmerOrders.filter((o) => o.status !== 'Completed' && o.status !== 'Cancelled').length;
  const pendingReqCount = requirements.filter((r) => r.status === 'Pending').length;

  const recommendedProducts = products.slice(0, 3);
  const recentOrders = farmerOrders.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-green-900 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-700/70 text-emerald-200 border border-emerald-600/50">
              Kharif Season 2026 Active
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2 text-white">
              Namaste, {user?.name || 'Ramesh Patel'}!
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 max-w-xl">
              Your farm in {user?.farmerProfile?.village || 'Baramati'}, {user?.farmerProfile?.district || 'Pune'} ({user?.farmerProfile?.farmSizeAcres || 12.5} acres) has <strong>{crops.length} registered crops</strong> in active growth phases.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/farmer/crops"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-emerald-800 font-bold text-xs hover:bg-emerald-50 shadow transition-all"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Register New Crop</span>
            </Link>
            <Link
              to="/farmer/products"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-700 text-white font-semibold text-xs border border-emerald-500/50 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Search Inputs</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Crops"
          value={`${crops.length} Crops`}
          icon={Sprout}
          description="Soybean, Bt Cotton & upcoming Rabi"
          trend="up"
          change="+1 Crop"
          onClick={() => navigate('/farmer/crops')}
        />

        <StatCard
          title="Product Searches"
          value="48 Searches"
          icon={ShoppingBag}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
          description="IFFCO Urea, DAP, Confidor"
          onClick={() => navigate('/farmer/products')}
        />

        <StatCard
          title="Pending Requirements"
          value={`${pendingReqCount} Active`}
          icon={FileQuestion}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
          description="Quotes received from local shops"
          onClick={() => navigate('/farmer/requirements')}
        />

        <StatCard
          title="Active Orders"
          value={`${activeOrdersCount} in Transit`}
          icon={Package}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          description="Live order tracking available"
          onClick={() => navigate('/farmer/orders')}
        />
      </div>

      {/* AI Insights Promotional Callout */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-950 rounded-2xl p-6 text-white shadow-sm border border-purple-800/60 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-600/40 border border-purple-500/40 flex items-center justify-center shrink-0 text-purple-300">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-300 uppercase tracking-wider">
              <span>AI Agronomic Intelligence</span>
              <span className="text-slate-400">• Confidence 93%</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Crop-Based Input Recommendation for Sowing & Flowering Stage
            </h3>
            <p className="text-xs text-purple-200 mt-1 max-w-2xl leading-relaxed">
              Based on your registered <strong>6 acres of Soybean (JS-335)</strong> in vegetative stage, basal DAP and systemic sucking pest prevention (Confidor/Saaf) will experience high regional demand.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/farmer/products"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-colors"
          >
            View Products
          </Link>
          <Link
            to="/farmer/ai-insights"
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-colors"
          >
            View AI Insights
          </Link>
        </div>
      </div>

      {/* Main Grid: My Crops + Recommended Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: My Crops Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">My Registered Crops</h2>
              <p className="text-xs text-slate-500">Live monitoring of crop growth stages and harvest dates</p>
            </div>
            <Link
              to="/farmer/crops"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <span>Manage All Crops</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {crops.map((crop) => (
              <div
                key={crop.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-500 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {crop.cropType} Season
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1">{crop.cropName}</h3>
                      <p className="text-xs text-slate-500">{crop.variety || 'Certified Hybrid'}</p>
                    </div>

                    <Badge variant="success" size="sm">
                      {crop.cropStage}
                    </Badge>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Area:</span>
                      <span className="font-semibold text-slate-900">{crop.farmAreaAcres} Acres</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Planted:</span>
                      <span className="text-slate-700">{crop.plantingDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Expected Harvest:</span>
                      <span className="text-emerald-700 font-medium">{crop.expectedHarvestDate}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">Status: {crop.healthStatus || 'Healthy'}</span>
                  <Link
                    to="/farmer/crops"
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    View Details &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recommended Products */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recommended Products</h2>
              <p className="text-xs text-slate-500">In stock at local authorized dealer</p>
            </div>
            <Link
              to="/farmer/products"
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              <span>Marketplace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {recommendedProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-3"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{product.category}</span>
                  <h4 className="text-xs font-bold text-slate-900 truncate">{product.name}</h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-bold text-emerald-700 font-mono">₹{product.price.toLocaleString('en-IN')}</span>
                    <span className="text-[11px] text-slate-400">/{product.unit}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                    <Store className="w-3 h-3 text-slate-400" />
                    <span>{product.shopName}</span>
                  </div>
                </div>

                <Link
                  to={`/farmer/products/${product.id}`}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200 transition-colors shrink-0"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <p className="text-xs text-slate-500">Track current dispatches and counter pickups</p>
          </div>
          <Link
            to="/farmer/orders"
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>All Orders ({farmerOrders.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Order ID</th>
                <th className="py-3 px-4 font-semibold">Product Items</th>
                <th className="py-3 px-4 font-semibold">Agri Shop</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Amount</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-mono font-semibold text-slate-900">{ord.orderNumber}</td>
                  <td className="py-3 px-4 text-slate-800">
                    {ord.items.map((i) => `${i.productName} (${i.quantity} ${i.unit})`).join(', ')}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{ord.shopName}</td>
                  <td className="py-3 px-4 text-slate-500">{ord.orderDate}</td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-700">
                    ₹{ord.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        ord.status === 'Completed' ? 'success' :
                        ord.status === 'Processing' ? 'info' :
                        ord.status === 'Ready' ? 'purple' : 'warning'
                      }
                      size="sm"
                    >
                      {ord.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      to={`/farmer/orders/${ord.id}`}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-800"
                    >
                      Track Order &rarr;
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
