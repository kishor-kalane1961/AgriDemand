import React, { useState } from 'react';
import { SimpleBarChart } from '../../components/common/SimpleCharts';
import { Badge } from '../../components/common/Badge';
import {
  TrendingUp,
  BarChart3,
  Search,
  Users,
  Target,
  FileQuestion,
  RotateCw,
  Sparkles,
  Calendar
} from 'lucide-react';

export const ShopAnalyticsPage: React.FC = () => {
  const [timeFilter, setTimeFilter] = useState<'Daily' | 'Weekly' | 'Monthly' | 'Yearly'>('Monthly');

  return (
    <div className="space-y-6">
      {/* Header & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Commercial & Demand Analytics</h1>
          <p className="text-xs text-slate-500">
            Multi-dimensional telemetry linking farmer search volume, seasonal demand peaks, and counter sales velocity.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-slate-200 text-xs font-semibold">
          {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                timeFilter === filter
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of 4 Analytical Cards / Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Product-wise Revenue */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Product-Wise Sales Volume</h2>
            <Badge variant="success" size="sm">Top Revenue</Badge>
          </div>
          <p className="text-xs text-slate-500">Gross counter sales by key agricultural input:</p>

          <SimpleBarChart
            items={[
              { label: 'Soybean Seeds (JS-335 Certified)', value: 168000, color: 'bg-emerald-600' },
              { label: 'DAP 18:46:0 Fertilizer (IFFCO)', value: 128250, color: 'bg-teal-600' },
              { label: 'IFFCO Neem Coated Urea', value: 74480, color: 'bg-blue-600' },
              { label: 'Bayer Confidor Insecticide', value: 55180, color: 'bg-purple-600' },
              { label: 'Mahyco Bt Cotton Hybrid', value: 43200, color: 'bg-amber-600' },
            ]}
            unit="₹"
          />
        </div>

        {/* Chart 2: Farmer Search & Intent Activity */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Early Farmer Search Frequency</h2>
            <Badge variant="purple" size="sm">Early Signal</Badge>
          </div>
          <p className="text-xs text-slate-500">Most queried terms in your local APMC radius (past 14 days):</p>

          <SimpleBarChart
            items={[
              { label: 'Neem Coated Urea (Subsidized)', value: 420, color: 'bg-purple-600' },
              { label: 'JS-335 Soybean Certified Seeds', value: 385, color: 'bg-emerald-600' },
              { label: 'DAP 18:46:0 Basal Application', value: 290, color: 'bg-blue-600' },
              { label: 'Confidor / Sucking Pest Sprays', value: 184, color: 'bg-amber-600' },
              { label: 'Battery Knapsack Power Sprayers', value: 92, color: 'bg-teal-600' },
            ]}
            unit="queries"
          />
        </div>

        {/* Chart 3: Inventory Turnover Ratio */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Inventory Turnover Rates</h2>
            <Badge variant="info" size="sm">Efficiency</Badge>
          </div>
          <p className="text-xs text-slate-500">Stock cycle velocity in days per category:</p>

          <SimpleBarChart
            items={[
              { label: 'Certified Seeds (Peak Sowing)', value: 12, color: 'bg-emerald-600' },
              { label: 'Urea & Basal Fertilizers', value: 18, color: 'bg-teal-600' },
              { label: 'Foliar Insecticides & Fungicides', value: 32, color: 'bg-blue-600' },
              { label: 'Knapsack Sprayers & Hardware', value: 75, color: 'bg-slate-500' },
            ]}
            unit="days"
          />
        </div>

        {/* Card 4: Forecast Model Accuracy */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">ML Forecast Accuracy Tracking</h2>
              <span className="text-xs font-mono font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded border border-purple-200">
                Model: RF-v2.4
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Historical validation comparing 14-day advance AI forecast with actual counter POS settlement:
            </p>

            <div className="grid grid-cols-3 gap-3 mt-6 text-center">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] uppercase font-bold text-emerald-700">Precision</span>
                <div className="text-2xl font-black font-mono text-emerald-800 mt-0.5">92.4%</div>
              </div>

              <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200">
                <span className="text-[10px] uppercase font-bold text-purple-700">R² Fit</span>
                <div className="text-2xl font-black font-mono text-purple-800 mt-0.5">0.918</div>
              </div>

              <div className="p-3 rounded-2xl bg-blue-50 border border-blue-200">
                <span className="text-[10px] uppercase font-bold text-blue-700">Mean Lead</span>
                <div className="text-2xl font-black font-mono text-blue-800 mt-0.5">18.2d</div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-600">
            <strong>Key Takeaway:</strong> Early crop registrations provide an average 18.2 day advance warning before retail demand peaks at your counter.
          </div>
        </div>
      </div>
    </div>
  );
};
