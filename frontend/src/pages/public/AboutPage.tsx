import { useI18n } from '../../i18n/locale'
import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Target, Shield, HeartHandshake, ArrowRight } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const { t } = useI18n()
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4">
          <Badge variant="success" size="md">{t("Our Mission & Origin")}{' '}</Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">{t("Solving the Agricultural Input Supply Mismatch")}{' '}</h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">{t("Every monsoon season, Indian farmers face artificial shortages or delay-induced yield losses for critical seeds and fertilizers, while local retailers struggle with unpredictable stock-outs and unsold shelf expirations.")}{' '}</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-3">{t("Connecting Farm Records and Shop Inventory")}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t("Traditional inventory management models only register demand when the cash register rings. By that time, it's often too late: seed quotas are closed, manufacturer dispatch depots are exhausted, and transit delays leave farmers empty-handed during the narrow 10-day optimal sowing window.")}{' '}</p>
            <p className="text-sm text-slate-600 leading-relaxed mt-3">{t("AgriDemand records crops and input requirements alongside shop inventory, enquiries, and orders. Those records support operational dashboards and sales reports.")}{' '}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">{t("Demand Forecasting · Coming Soon")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Seasonal demand forecasting and AI recommendations are planned for a future phase.")}{' '}</p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">{t("Shop Verification")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Administrators review shop registration and dealer license details and record their decisions.")}{' '}</p>
            </div>

            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">{t("Stock and Expiry Tracking")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Shop owners can update stock levels and identify low-stock and expiring products.")}{' '}</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-emerald-900 text-white rounded-3xl p-8 text-center space-y-4">
          <h3 className="text-2xl font-bold">{t("Join the Demand Intelligence Movement")}</h3>
          <p className="text-sm text-emerald-200 max-w-xl mx-auto">{t("Keep farm records, explore input listings, and manage shop inventory and sales.")}{' '}</p>
          <div className="pt-2">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-xs transition-colors"
            >
              <span>{t("Get Started Now")}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
