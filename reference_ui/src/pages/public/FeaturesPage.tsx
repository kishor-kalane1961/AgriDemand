import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import {
  Sprout,
  Store,
  ShieldCheck,
  TrendingUp,
  BrainCircuit,
  Search,
  Package,
  Layers,
  Sparkles,
  Receipt,
  FileQuestion,
  Database,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export const FeaturesPage: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="success" size="md" className="mb-3">
            Platform Capabilities
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Designed for Modern Agricultural Efficiency
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600">
            A comprehensive suite of tools connecting farmers, authorized retailers, and agricultural administrators.
          </p>
        </div>

        {/* Feature Pillar 1: Farmer Features */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Farmer Workspace</h2>
              <p className="text-xs text-slate-500">Self-service crop logging, genuine input procurement, and crop guidance</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Interactive Crop Diary</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Register crops by season (Kharif, Rabi, Zaid), crop variety, sowing date, and farm acreage. Automatically updates days-to-harvest.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Live Input Marketplace</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Filter verified seeds, fertilizers, and pesticides by local shop availability, price, and crop compatibility with instant booking.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Broadcast Input Requirements</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Post specific seed varieties or bulk fertilizer quantity requests for upcoming sowing dates. Local certified shops respond with competitive quotes.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Pillar 2: Shop Owner Features */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Agricultural Shop Owner Workspace</h2>
              <p className="text-xs text-slate-500">Retail counter operations, ML forecasting, and proactive stock replenishment</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">ML Demand Forecasting</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Visual curves comparing historical sales against predictive demand driven by local farmer registrations and search volumes.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Proactive AI Reorder Alerts</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive high early demand alerts, low-stock warnings, and expiring batch mitigations before stock shortages impact retail operations.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Farmer Enquiry Converter & Invoices</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Convert inbound farmer inquiries directly to active orders and generate GST-compliant agricultural invoices with single click.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Pillar 3: Admin & Supply Chain Control */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Platform Command Center</h2>
              <p className="text-xs text-slate-500">Dealer license verification, crop acreages, and ML dataset orchestration</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Dealer Verification Workflow</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Audit dealer license numbers, seed certificates, and GST registration before authorizing public catalog visibility.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Regional Macro Intelligence</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Monitor district-level acreage distribution (Soybean vs Cotton vs Wheat) and regional input search heatmaps.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">Dataset Versioning & Retraining</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Manage historical sales records, sowing datasets, and meteorological inputs with automated model retraining hooks.
              </p>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div className="text-center pt-8">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 shadow-md transition-all"
          >
            <span>Register Your Account Today</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
