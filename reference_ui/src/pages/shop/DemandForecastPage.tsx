import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { DemandForecast, CropSeason, ProductCategory } from '../../types';
import { DemandComparisonChart, SimpleBarChart } from '../../components/common/SimpleCharts';
import { Badge } from '../../components/common/Badge';
import {
  BrainCircuit,
  Sparkles,
  TrendingUp,
  Filter,
  Layers,
  Sprout,
  Calendar,
  AlertTriangle,
  Info,
  CheckCircle2,
  ArrowUpRight,
  Boxes
} from 'lucide-react';

export const DemandForecastPage: React.FC = () => {
  const { forecasts, products } = useData();

  const [selectedProductId, setSelectedProductId] = useState<string>('fc-1');
  const [selectedSeason, setSelectedSeason] = useState<CropSeason | 'All'>('Kharif');
  const [timePeriod, setTimePeriod] = useState<string>('Next 30 Days');

  const currentForecast = forecasts.find((f) => f.id === selectedProductId) || forecasts[0];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg border border-purple-800/40 relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-purple-800/60 text-purple-300 border border-purple-600/40">
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Machine Learning Demand Engine &bull; Model v2.4</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              ML Demand Forecast & Early Signals
            </h1>
            <p className="text-xs sm:text-sm text-purple-200/90 leading-relaxed">
              Predictive demand trajectories powered by pre-sowing farmer crop registrations, input search velocities, and agro-climatic indices.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-900/60 rounded-2xl border border-purple-700/50 text-right">
              <span className="text-[10px] text-purple-300 block uppercase font-bold">Model Confidence</span>
              <span className="text-2xl font-black font-mono text-emerald-400">93.4%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Filter Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <Filter className="w-4 h-4 text-emerald-600" />
            <span>Forecast Configuration Controls</span>
          </div>
          <span className="text-xs text-slate-400 font-medium">Auto-calibrating against regional farmer telemetry</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* Product Selector */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Target Agricultural Product</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white font-semibold"
            >
              {forecasts.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.productName} ({f.category})
                </option>
              ))}
            </select>
          </div>

          {/* Season Selector */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Agricultural Season</label>
            <select
              value={selectedSeason}
              onChange={(e) => setSelectedSeason(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="Kharif">Kharif (Monsoon Sowing)</option>
              <option value="Rabi">Rabi (Winter Planting)</option>
              <option value="Zaid">Zaid (Summer Cash Crops)</option>
            </select>
          </div>

          {/* Time Horizon */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Prediction Window</label>
            <select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="Next 30 Days">Next 30 Days (Peak Sowing)</option>
              <option value="Next 60 Days">Next 60 Days (Vegetative Top-Dressing)</option>
              <option value="Next 90 Days">Next 90 Days (Harvest & Maturity)</option>
            </select>
          </div>

          {/* Target Crop Mapping */}
          <div>
            <label className="block font-medium text-slate-700 mb-1">Registered Farmer Crop</label>
            <input
              type="text"
              readOnly
              value={currentForecast.crop}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 font-medium"
            />
          </div>
        </div>
      </div>

      {/* 4 Detailed Forecast Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Current Stock */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase">Current Inventory</span>
          <div className="text-2xl font-extrabold font-mono text-slate-900">
            {currentForecast.currentStock}
          </div>
          <div className="text-xs text-slate-500">{currentForecast.unit} in store</div>
        </div>

        {/* Card 2: Predicted Demand */}
        <div className="bg-white rounded-2xl border border-purple-200 p-5 shadow-sm space-y-1 bg-purple-50/20">
          <span className="text-xs font-semibold text-purple-800 uppercase flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ML Predicted Demand</span>
          </span>
          <div className="text-2xl font-extrabold font-mono text-purple-900">
            {currentForecast.predictedDemand}
          </div>
          <div className="text-xs text-purple-700 font-medium flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+{currentForecast.demandChangePct}% demand surge</span>
          </div>
        </div>

        {/* Card 3: Recommended Stock */}
        <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-sm space-y-1 bg-emerald-50/20">
          <span className="text-xs font-semibold text-emerald-800 uppercase flex items-center gap-1">
            <Boxes className="w-3.5 h-3.5" />
            <span>Recommended Procurement</span>
          </span>
          <div className="text-2xl font-extrabold font-mono text-emerald-800">
            {currentForecast.recommendedStock}
          </div>
          <div className="text-xs text-emerald-600 font-medium">
            Safe buffer for 0 stock-outs
          </div>
        </div>

        {/* Card 4: Model Confidence */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1">
          <span className="text-xs font-semibold text-slate-500 uppercase">Confidence Rating</span>
          <div className="text-2xl font-extrabold font-mono text-slate-900">
            {currentForecast.confidencePct}%
          </div>
          <div className="text-xs text-slate-500">Based on multi-source spatial weights</div>
        </div>
      </div>

      {/* Primary Chart: Historical Sales vs Predicted Demand */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Trajectory: Actual Retail POS Receipts vs ML Forward Demand
            </h2>
            <p className="text-xs text-slate-500">
              Solid line records past sales. Dashed purple line projects forward demand based on farmer early signals.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-100 text-emerald-800 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Recorded Sales (Jan - Jun)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-purple-100 text-purple-800 font-semibold">
              <span className="w-2 h-2 rounded-full bg-purple-600" />
              Predicted Demand (Jul - Sep)
            </span>
          </div>
        </div>

        <DemandComparisonChart
          data={[]}
          productName={currentForecast.productName}
          height={280}
        />
      </div>

      {/* Early Signals Anatomy Section */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
            <Sprout className="w-4 h-4" />
            <span>The Science of Early Demand Signals</span>
          </span>
          <h3 className="text-xl font-bold text-slate-900 mt-1">
            Why is Demand for {currentForecast.productName} Projected to Surge?
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            The AI model aggregates non-transactional precursor activities across your 15km commercial territory:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="font-bold text-slate-900 block">Farmer Crop Declarations</span>
            <div className="text-2xl font-black font-mono text-emerald-700">
              {currentForecast.earlySignals.cropRegistrationsCount}
            </div>
            <p className="text-slate-600">
              Farmers in Baramati cluster registered crop landholdings expecting planting within 14 days.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="font-bold text-slate-900 block">Marketplace Search Growth</span>
            <div className="text-2xl font-black font-mono text-purple-700">
              +{currentForecast.earlySignals.searchVolumeGrowthPct}%
            </div>
            <p className="text-slate-600">
              Search velocity for this brand and chemical compound in your local APMC radius over past 7 days.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="font-bold text-slate-900 block">Direct Farmer Requirements</span>
            <div className="text-2xl font-black font-mono text-amber-700">
              {currentForecast.earlySignals.farmerRequirementsCount}
            </div>
            <p className="text-slate-600">
              Unfulfilled quantity requests broadcast by local growers awaiting dealer stock confirmation.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <span className="font-bold text-slate-900 block">Agro-Climatic Factor</span>
            <div className="text-xs font-semibold text-sky-800 bg-sky-50 p-2 rounded-xl border border-sky-200">
              {currentForecast.earlySignals.weatherCondition}
            </div>
            <p className="text-slate-600">
              Favorable rainfall accelerates sowing soil readiness and basal fertilizer application.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
