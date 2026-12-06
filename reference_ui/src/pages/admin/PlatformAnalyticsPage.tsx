import React, { useState } from 'react';
import { SimpleBarChart } from '../../components/common/SimpleCharts';
import { StatCard } from '../../components/common/StatCard';
import { Badge } from '../../components/common/Badge';
import {
  BarChart3,
  Users,
  Store,
  TrendingUp,
  Search,
  Sprout,
  Activity,
  Layers
} from 'lucide-react';

export const PlatformAnalyticsPage: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">State Agricultural Demand & Macro Intelligence</h1>
        <p className="text-xs text-slate-500">
          Aggregated demand telemetry across 14 APMC clusters and 48,000+ crop declaration acreage points.
        </p>
      </div>

      {/* Top 4 Macro Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="State Registered Farmers"
          value="1,420"
          icon={Users}
          description="Across Pune, Sangli & Satara"
          trend="up"
          change="+18.2%"
        />

        <StatCard
          title="Verified Dealer Network"
          value="184 Shops"
          icon={Store}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
          description="APMC authorized dealers"
        />

        <StatCard
          title="Total Trade Volume"
          value="₹1.48 Crore"
          icon={TrendingUp}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
          description="FY 26 Kharif cumulative"
          trend="up"
          change="+34.0%"
        />

        <StatCard
          title="Avg Demand Signal Lead"
          value="18.2 Days"
          icon={Activity}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          description="Pre-purchase warning window"
        />
      </div>

      {/* Grid of Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Most Searched Products */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Most Searched Inputs (Early Signal)</h2>
            <Badge variant="purple" size="sm">Search Velocity</Badge>
          </div>
          <p className="text-xs text-slate-500">Search query distribution by farmers in the last 14 days:</p>

          <SimpleBarChart
            items={[
              { label: 'Neem Coated Urea 45kg (Subsidized)', value: 4820, color: 'bg-purple-600' },
              { label: 'Soybean Seeds JS-335 / Phule Sangam', value: 3910, color: 'bg-emerald-600' },
              { label: 'DAP 18:46:0 Di-Ammonium Phosphate', value: 3100, color: 'bg-teal-600' },
              { label: 'Bayer Confidor Insecticide (Imidacloprid)', value: 1840, color: 'bg-blue-600' },
              { label: 'Coromandel Gromor Complex Fertilizer', value: 1210, color: 'bg-amber-600' },
            ]}
            unit="searches"
          />
        </div>

        {/* Chart 2: Regional Crop Acreage Trends */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Regional Farmer Crop Acreage Trends</h2>
            <Badge variant="success" size="sm">Kharif Sowing</Badge>
          </div>
          <p className="text-xs text-slate-500">Acreage declared across registered landholdings:</p>

          <SimpleBarChart
            items={[
              { label: 'Soybean (Kharif Oilseed)', value: 8420, color: 'bg-emerald-600' },
              { label: 'Bt Cotton (Cash Crop)', value: 5180, color: 'bg-teal-600' },
              { label: 'Wheat (Upcoming Rabi Cereal)', value: 3450, color: 'bg-blue-600' },
              { label: 'Paddy / Rice (Wetland)', value: 2190, color: 'bg-amber-600' },
              { label: 'Maize & Coarse Grains', value: 1640, color: 'bg-purple-600' },
            ]}
            unit="acres"
          />
        </div>

        {/* Chart 3: Input Demand vs Supply Fulfillment */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Regional Demand vs Available Shop Inventory</h2>
            <Badge variant="info" size="sm">Stock Balance</Badge>
          </div>
          <p className="text-xs text-slate-500">Comparing predicted taluka demand with live shop stocks:</p>

          <SimpleBarChart
            items={[
              { label: 'Soybean Seeds: Demand 12,500 vs Stock 8,400', value: 67, color: 'bg-amber-600' },
              { label: 'Neem Coated Urea: Demand 18,000 vs Stock 6,200', value: 34, color: 'bg-rose-600' },
              { label: 'DAP Fertilizer: Demand 9,500 vs Stock 7,800', value: 82, color: 'bg-emerald-600' },
              { label: 'Cotton Insecticides: Demand 4,200 vs Stock 4,100', value: 98, color: 'bg-teal-600' },
            ]}
            unit="% fulfillment"
          />
        </div>

        {/* Chart 4: Mandi Retail Activity */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Cluster Participation & Trade Index</h2>
            <Badge variant="neutral" size="sm">APMC Activity</Badge>
          </div>
          <p className="text-xs text-slate-500">Trade settlement volume by agricultural market yard:</p>

          <SimpleBarChart
            items={[
              { label: 'APMC Baramati Mandi Complex', value: 580000, color: 'bg-emerald-600' },
              { label: 'APMC Daund Agri Market', value: 340000, color: 'bg-teal-600' },
              { label: 'APMC Indapur Krishi Mandi', value: 290000, color: 'bg-blue-600' },
              { label: 'APMC Sangli Market Yard', value: 270000, color: 'bg-purple-600' },
            ]}
            unit="₹"
          />
        </div>
      </div>
    </div>
  );
};
