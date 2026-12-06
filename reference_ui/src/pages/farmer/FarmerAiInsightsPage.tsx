import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Badge } from '../../components/common/Badge';
import {
  Sparkles,
  Sprout,
  AlertCircle,
  TrendingUp,
  BrainCircuit,
  ArrowRight,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';

export const FarmerAiInsightsPage: React.FC = () => {
  const { user } = useAuth();
  const { crops, products } = useData();

  const insightsList = [
    {
      id: 'ins-1',
      title: 'Soybean (Vegetative Stage) — Foliar Micro-Nutrient Boost',
      crop: 'Soybean (JS-335)',
      stage: 'Vegetative (Day 25-35)',
      confidence: 94,
      explanation:
        'Based on your registered 6.0 acres of Soybean in Baramati and local soil health patterns (Black Soil), vegetative leaf growth demands prompt water-soluble 19:19:19 or Cheated Zinc application before flowering begins.',
      productId: 'prod-7',
      productName: 'Coromandel Gromor 28-28-0 Complex',
      timing: 'Apply within next 7 days',
      demandLevel: 'High Local Demand (+38%)'
    },
    {
      id: 'ins-2',
      title: 'Bt Cotton — Sucking Pest (Jassids & Thrips) Preventive Spray',
      crop: 'Bt Cotton',
      stage: 'Flowering & Square Formation',
      confidence: 91,
      explanation:
        'Humid weather conditions logged across Pune district indicate peak egg hatching for sucking pests. Preventive systemic insecticide application preserves square retention and prevents leaf curl.',
      productId: 'prod-4',
      productName: 'Bayer Confidor (Imidacloprid 17.8% SL)',
      timing: 'Pre-flowering flush window',
      demandLevel: 'Surging Inquiries (+52%)'
    },
    {
      id: 'ins-3',
      title: 'Upcoming Rabi Wheat — Advance Seed Booking Advisory',
      crop: 'Wheat (GW-322 / Lokwan)',
      stage: 'Upcoming Rabi Sowing (November)',
      confidence: 88,
      explanation:
        'Local seed corporations project early quota exhaustion for certified GW-322 wheat seed lots. Booking seed requirements 3 weeks ahead prevents dealer surcharges.',
      productId: 'prod-1',
      productName: 'Soybean & Certified Wheat Seed Reserve',
      timing: 'Book by late September',
      demandLevel: 'Advance Early Signal'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <h1 className="text-2xl font-bold text-slate-900">AI-Assisted Agricultural Insights</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Predictive crop stage advisories and input recommendations calculated from your registered farm profile.
        </p>
      </div>

      {/* Mandatory Disclaimer Box */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="block font-bold">Important Agronomic Advisory Notice:</strong>
          These recommendations are AI-assisted analytical insights derived from registered crop stages, regional agro-climatic telemetry, and local demand trends. They are intended as decision-support guidance and <strong>not guaranteed agronomic outcomes</strong>. Consult your local Krishi Vigyan Kendra (KVK) officer before applying regulated pesticides.
        </div>
      </div>

      {/* Section 1: Crop-Based Suggestions */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Crop-Based Product Suggestions</h2>
          <span className="text-xs text-slate-500 font-medium">Mapped to {crops.length} registered crops</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {insightsList.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-purple-400 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                    {item.crop}
                  </span>

                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-100/60 px-2 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3 text-purple-600" />
                    <span>{item.confidence}% Confidence</span>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mb-1">{item.title}</h3>
                <p className="text-xs text-slate-500 mb-3">Stage: <strong>{item.stage}</strong></p>

                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {item.explanation}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Timing:</span>
                    <span className="font-semibold text-emerald-700">{item.timing}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Mandi Status:</span>
                    <span className="font-semibold text-amber-700">{item.demandLevel}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 truncate max-w-[150px]">
                  {item.productName}
                </span>
                <Link
                  to={`/farmer/products/${item.productId}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  <span>View Product</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Demand Information Explanation */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-emerald-700" />
          <h2 className="text-base font-bold text-slate-900">How AgriDemand AI Evaluates Your District</h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
          By combining data from 184 registered farmers in Baramati taluka, search query volumes on the marketplace, and meteorological rainfall indices, our models forecast input demand spikes up to 3 weeks before retail stock-outs happen.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-emerald-700 font-bold mb-1">Crop Sowing Signals</div>
            <p className="text-slate-600">820+ acres of registered Soybean create an aggregate basal fertilizer requirement of 1,200 DAP bags.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-emerald-700 font-bold mb-1">Search Velocity</div>
            <p className="text-slate-600">Searches for Neem Coated Urea have risen +72% this week, prompting retail stock replenishment.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-emerald-700 font-bold mb-1">Timely Fulfilment</div>
            <p className="text-slate-600">Partner shops stock inputs in advance, ensuring certified seeds are available at fair government rates.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
