import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Badge } from '../../components/common/Badge';
import {
  Sparkles,
  AlertTriangle,
  Boxes,
  TrendingUp,
  ArrowRight,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Info
} from 'lucide-react';

export const AiRecommendationsPage: React.FC = () => {
  const { recommendations, products } = useData();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h1 className="text-2xl font-bold text-slate-900">AI Inventory Recommendations</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Proactive inventory actions suggested by analyzing early farmer demand signals, sales history, and seasonal patterns.
        </p>
      </div>

      {/* Analytical Disclaimer Notice */}
      <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 flex items-start gap-3 text-slate-700 text-xs">
        <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="block font-bold text-slate-900">Advisory Disclaimer:</strong>
          These AI suggestions are derived from mathematical modeling of registered farmer crop declarations and local search queries. They are decision-support aids and <strong>not guaranteed predictions</strong>. Retailers should exercise independent commercial judgment regarding credit terms and warehouse limits.
        </div>
      </div>

      {/* Recommendations Cards List */}
      <div className="space-y-4">
        {recommendations.map((rec) => {
          const product = products.find((p) => p.id === rec.relatedProductId);

          return (
            <div
              key={rec.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4 hover:border-emerald-400 transition-all"
            >
              {/* Card Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        rec.type === 'HIGH_DEMAND' ? 'bg-purple-100 text-purple-800' :
                        rec.type === 'RESTOCK' ? 'bg-rose-100 text-rose-800' :
                        rec.type === 'EXPIRY_RISK' ? 'bg-amber-100 text-amber-800' :
                        'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {rec.badge}
                    </span>
                    <span className="text-xs text-slate-400">Generated: {rec.dateGenerated}</span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{rec.title}</h2>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Model Confidence</span>
                  <span className="font-mono text-base font-extrabold text-purple-700">
                    {rec.confidencePct}% Probability
                  </span>
                </div>
              </div>

              {/* Reason Explanation */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs space-y-1.5">
                <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Early Signal Analysis:</span>
                <p className="text-slate-700 leading-relaxed">{rec.reason}</p>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-slate-400 block mb-0.5">Associated Product:</span>
                  <span className="font-bold text-slate-900">{rec.relatedProductName}</span>
                </div>

                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <span className="text-slate-400 block mb-0.5">Projected Demand:</span>
                  <span className="font-bold text-purple-700 font-mono">{rec.predictedDemand}</span>
                </div>
              </div>

              {/* Suggested Action Bar */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-slate-600">
                  <strong>Suggested Action:</strong> {rec.suggestedAction}
                </div>

                <div className="flex items-center gap-2">
                  {product && (
                    <Link
                      to={`/farmer/products/${product.id}`}
                      className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors"
                    >
                      View Product
                    </Link>
                  )}

                  <Link
                    to="/shop/inventory"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
                  >
                    <Boxes className="w-4 h-4" />
                    <span>Update Inventory</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
