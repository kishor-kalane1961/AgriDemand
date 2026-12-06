import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Sprout, Users, Target, Shield, HeartHandshake, ArrowRight } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4">
          <Badge variant="success" size="md">
            Our Mission & Origin
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Solving the Agricultural Input Supply Mismatch
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Every monsoon season, Indian farmers face artificial shortages or delay-induced yield losses for critical seeds and fertilizers, while local retailers struggle with unpredictable stock-outs and unsold shelf expirations.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-3">The Core Innovation: Early Demand Signals</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Traditional inventory management models only register demand when the cash register rings. By that time, it's often too late: seed quotas are closed, manufacturer dispatch depots are exhausted, and transit delays leave farmers empty-handed during the narrow 10-day optimal sowing window.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">
              AgriDemand AI operates on a fundamental truth: <strong>Agricultural demand is physically rooted in the soil weeks before purchase happens.</strong> By allowing farmers to register their crops, farm acreages, and search intentions, the platform aggregates spatial early demand telemetry that informs retailers and distributors well ahead of time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Precision Forecasting</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Combining farmer declarations, search intents, and historical sales trends into high-confidence demand trajectories.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Verified Retail Ecosystem</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Connecting farmers exclusively with authorized, licensed agro-chemical and seed retailers to eliminate counterfeit inputs.
              </p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Zero Dead Stock</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Empowering shop owners to restock what will actually sell, minimizing seasonal inventory write-offs.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-emerald-900 text-white rounded-3xl p-8 text-center space-y-4">
          <h3 className="text-2xl font-bold">Join the Demand Intelligence Movement</h3>
          <p className="text-sm text-emerald-200 max-w-xl mx-auto">
            Experience how predictive data science can stabilize input availability across agricultural clusters.
          </p>
          <div className="pt-2">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-xs transition-colors"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
