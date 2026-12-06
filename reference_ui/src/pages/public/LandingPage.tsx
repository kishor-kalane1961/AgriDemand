import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Sprout,
  Store,
  ShieldCheck,
  TrendingUp,
  BrainCircuit,
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Layers,
  Sparkles,
  Search,
  Package,
  Clock,
  Shield
} from 'lucide-react';
import { DemandPipelineVisual, DemandComparisonChart } from '../../components/common/SimpleCharts';
import { Badge } from '../../components/common/Badge';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginAs } = useAuth();

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-emerald-950 via-emerald-900 to-slate-900 text-white">
        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#16653412_1px,transparent_1px),linear-gradient(to_bottom,#16653412_1px,transparent_1px)] bg-[size:32px_32px] opacity-20" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen Agricultural Demand Intelligence</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Smart Demand Intelligence for <span className="text-emerald-400">Modern Agriculture</span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-300 max-w-2xl font-normal leading-relaxed mx-auto lg:mx-0">
                Connect farmers and agricultural shops with data-driven product demand insights. Turn early crop registrations and farmer search activity into predictive inventory accuracy.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-4">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 text-white font-bold text-sm hover:bg-emerald-400 shadow-lg shadow-emerald-500/30 transition-all hover:scale-105"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 backdrop-blur-md transition-all"
                >
                  <span>Learn More</span>
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-transparent hover:bg-white/10 text-emerald-300 font-semibold text-sm transition-all"
                >
                  <span>Login to Portal</span>
                </Link>
              </div>

              {/* Quick Persona Demo Shortcut Badges */}
              <div className="pt-6 border-t border-emerald-800/60 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs text-slate-400">
                <span>Instant Demo Access:</span>
                <button
                  onClick={() => { loginAs('FARMER'); navigate('/farmer/dashboard'); }}
                  className="px-2.5 py-1 rounded bg-emerald-800/70 hover:bg-emerald-700 text-emerald-200 border border-emerald-600/50 transition-colors font-medium flex items-center gap-1"
                >
                  <Sprout className="w-3 h-3 text-emerald-400" />
                  Farmer Dashboard
                </button>
                <button
                  onClick={() => { loginAs('SHOP_OWNER'); navigate('/shop/dashboard'); }}
                  className="px-2.5 py-1 rounded bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-600/50 transition-colors font-medium flex items-center gap-1"
                >
                  <Store className="w-3 h-3 text-amber-400" />
                  Shop Owner Dashboard
                </button>
                <button
                  onClick={() => { loginAs('ADMIN'); navigate('/admin/dashboard'); }}
                  className="px-2.5 py-1 rounded bg-sky-900/60 hover:bg-sky-800 text-sky-200 border border-sky-600/50 transition-colors font-medium flex items-center gap-1"
                >
                  <ShieldCheck className="w-3 h-3 text-sky-400" />
                  Admin Dashboard
                </button>
              </div>
            </div>

            {/* Right Hero Visual: Agricultural Dashboard Simulation */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Glow backdrop */}
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 opacity-30 blur-xl" />

                <div className="relative rounded-2xl bg-slate-900/90 border border-emerald-500/30 p-5 shadow-2xl backdrop-blur-xl text-slate-100">
                  {/* Top Bar of Illustration */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                      <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                      <span className="text-[11px] font-mono text-slate-400 ml-2">AgriDemand Live Telemetry</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      ML Active
                    </span>
                  </div>

                  {/* Visual Components Stack */}
                  <div className="space-y-3.5">
                    {/* Farmer Activity Signal Card */}
                    <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/80 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                          <Sprout className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">Farmer Crop Activity</div>
                          <div className="text-[11px] text-slate-400">184 farmers registered Soybean in Baramati</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-400">+42.5% Early Surge</span>
                    </div>

                    {/* Mini Forecast Chart Card */}
                    <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/80">
                      <div className="flex justify-between items-center text-xs mb-2">
                        <span className="font-semibold text-slate-300">Soybean Seed Demand Curve</span>
                        <span className="text-[10px] font-mono text-purple-400 font-bold">Predictive AI Peak</span>
                      </div>
                      <div className="h-16 flex items-end gap-1.5 pt-2">
                        {[
                          { m: 'Mar', h: 30, type: 'hist' },
                          { m: 'Apr', h: 45, type: 'hist' },
                          { m: 'May', h: 70, type: 'hist' },
                          { m: 'Jun', h: 85, type: 'hist' },
                          { m: 'Jul', h: 100, type: 'pred' },
                          { m: 'Aug', h: 60, type: 'pred' },
                        ].map((bar, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center gap-1">
                            <div
                              className={`w-full rounded-t transition-all ${
                                bar.type === 'pred'
                                  ? 'bg-gradient-to-t from-purple-600 to-purple-400 shadow-sm shadow-purple-500/50'
                                  : 'bg-emerald-600'
                              }`}
                              style={{ height: `${bar.h}%` }}
                            />
                            <span className="text-[9px] text-slate-400">{bar.m}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shop Restock Signal */}
                    <div className="bg-slate-800/80 rounded-xl p-3 border border-slate-700/80 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-amber-600/30 border border-amber-500/40 flex items-center justify-center text-amber-400">
                          <Store className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">Shop Restock Recommendation</div>
                          <div className="text-[11px] text-slate-400">Kisan Krishi Seva Kendra: Reorder 240 bags</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Action Required
                      </span>
                    </div>

                    {/* Verification & Accuracy Badge */}
                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                        Govt & APMC License Audited
                      </span>
                      <span className="font-mono text-emerald-400">92.4% Model Precision</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <Badge variant="success" size="md" className="mb-3">
              End-to-End System Workflow
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How Early Farmer Signals Power Predictive Supply
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Unlike traditional retail software that only looks at historical receipts, AgriDemand AI reads pre-sowing farmer activity as an actionable forward demand signal.
            </p>
          </div>

          {/* 6-Card Visual Demand Pipeline */}
          <DemandPipelineVisual />

          <div className="mt-12 text-center">
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800 shadow-md transition-all"
            >
              <span>Explore Platform Architecture</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <Badge variant="info" size="md" className="mb-3">
              Platform Features
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Built for Every Stakeholder in the Agri Supply Chain
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Comprehensive tools designed specifically for Indian agriculture, soil types, and Kharif/Rabi crop seasonality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Early Demand Intelligence</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Captures crop sowing intentions, acreages, and product search frequencies to alert agri-shops 3 weeks before demand strikes.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Smart Inventory & Expiry</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tracks shelf life, low-stock triggers, and batch expirations. Recommends targeted discounts for products nearing 30-day cutoffs.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Farmer Input Marketplace</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Search genuine seeds, fertilizers, and pesticides with live shop stock, transparent pricing, and instant booking with pickup options.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">AI Agronomic Insights</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tailored fertilizer doses and pest protection advisories mapped dynamically to each farmer's registered crop stage and acreage.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center mb-4">
                <Package className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Live Order Tracking & Invoicing</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Visual 5-step order progress timeline from order receipt to farm handover, with printable GST-compliant agricultural tax invoices.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Admin License Verification</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Rigorous dealer authentication ensuring only licensed agri-retailers sell certified seeds and regulated crop protection inputs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Selection Showcase Section */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Choose Your Role to Get Started</h2>
            <p className="mt-2 text-slate-600 text-sm">
              Tailored workspaces specifically built for farmers, agricultural input retailers, and administrative authorities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Farmer Card */}
            <div className="rounded-2xl border border-slate-200 p-7 bg-slate-50/70 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-5 shadow-md shadow-emerald-600/20">
                  <Sprout className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Farmer</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                  Manage your farm acreage, log crops, search verified inputs, place orders, submit requirements, and receive AI-backed advisory.
                </p>
                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Real-time local shop inventory</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Crop stage pest & fertilizer alerts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Live 5-step order tracking</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <Link
                  to="/register/farmer"
                  className="block w-full text-center px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm transition-all"
                >
                  Register as Farmer
                </Link>
                <button
                  onClick={() => { loginAs('FARMER'); navigate('/farmer/dashboard'); }}
                  className="block w-full text-center px-4 py-2 rounded-xl border border-emerald-300 text-emerald-700 hover:bg-emerald-100 font-medium text-xs transition-colors"
                >
                  Demo Farmer Login
                </button>
              </div>
            </div>

            {/* Shop Owner Card */}
            <div className="rounded-2xl border border-slate-200 p-7 bg-slate-50/70 hover:border-amber-500 hover:bg-amber-50/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center mb-5 shadow-md shadow-amber-600/20">
                  <Store className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Agricultural Shop Owner</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                  Manage inventory, track low stock, fulfill farmer orders, view ML-driven demand forecasts, and receive AI reorder alerts.
                </p>
                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    <span>ML Demand Forecasting dashboard</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    <span>Proactive stock-out & expiry warnings</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    <span>Farmer enquiry converter & invoices</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <Link
                  to="/register/shop"
                  className="block w-full text-center px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-sm transition-all"
                >
                  Register as Shop Owner
                </Link>
                <button
                  onClick={() => { loginAs('SHOP_OWNER'); navigate('/shop/dashboard'); }}
                  className="block w-full text-center px-4 py-2 rounded-xl border border-amber-300 text-amber-800 hover:bg-amber-100 font-medium text-xs transition-colors"
                >
                  Demo Shop Login
                </button>
              </div>
            </div>

            {/* Admin Card */}
            <div className="rounded-2xl border border-slate-200 p-7 bg-slate-50/70 hover:border-sky-500 hover:bg-sky-50/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center mb-5 shadow-md shadow-sky-600/20">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Platform Administrator</h3>
                <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                  Verify retail dealer licenses, oversee global orders, monitor regional crop trends, and manage machine learning datasets.
                </p>
                <ul className="space-y-2.5 text-xs text-slate-600 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    <span>Dealer license verification queue</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    <span>State-level crop acreages & trends</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-sky-600" />
                    <span>ML training pipeline dataset control</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <Link
                  to="/login"
                  className="block w-full text-center px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-sm transition-all"
                >
                  Admin Secure Login
                </Link>
                <button
                  onClick={() => { loginAs('ADMIN'); navigate('/admin/dashboard'); }}
                  className="block w-full text-center px-4 py-2 rounded-xl border border-sky-300 text-sky-800 hover:bg-sky-100 font-medium text-xs transition-colors"
                >
                  Demo Admin Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center">
                  <Sprout className="w-4 h-4" />
                </div>
                <span>AgriDemand AI</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Smart Farmer–Agri Shop Management and Demand Forecasting System. Transforming early agricultural activity into predictive supply reliability.
              </p>
            </div>

            <div>
              <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Navigation</h4>
              <ul className="space-y-2">
                <li><Link to="/" className="hover:text-emerald-400">Home</Link></li>
                <li><Link to="/features" className="hover:text-emerald-400">Features</Link></li>
                <li><Link to="/how-it-works" className="hover:text-emerald-400">How It Works</Link></li>
                <li><Link to="/about" className="hover:text-emerald-400">About the Project</Link></li>
                <li><Link to="/contact" className="hover:text-emerald-400">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Portals</h4>
              <ul className="space-y-2">
                <li><Link to="/login" className="hover:text-emerald-400">User Login</Link></li>
                <li><Link to="/register/farmer" className="hover:text-emerald-400">Farmer Registration</Link></li>
                <li><Link to="/register/shop" className="hover:text-emerald-400">Shop Registration</Link></li>
                <li><Link to="/admin/dashboard" className="hover:text-emerald-400">Admin Operations</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Architecture</h4>
              <p className="text-xs text-slate-400 mb-2">
                Designed for Spring Boot REST API + PostgreSQL + ML Predictive Pipeline integration.
              </p>
              <span className="inline-block px-2 py-1 rounded bg-slate-800 text-emerald-400 font-mono text-[10px]">
                API-Ready Client Architecture
              </span>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>&copy; {new Date().getFullYear()} AgriDemand AI Platform. All rights reserved.</div>
            <div className="flex gap-4">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Agricultural Compliance</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
