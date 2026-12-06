import { useI18n } from '../../i18n/locale'
import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import {
  Sprout,
  Store,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

export const FeaturesPage: React.FC = () => {
  const { t } = useI18n()
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="success" size="md" className="mb-3">{t("Platform Capabilities")}{' '}</Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">{t("Designed for Modern Agricultural Efficiency")}{' '}</h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600">{t("A comprehensive suite of tools connecting farmers, authorized retailers, and agricultural administrators.")}{' '}</p>
        </div>

        {/* Feature Pillar 1: Farmer Features */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{t("Farmer Workspace")}</h2>
              <p className="text-xs text-slate-500">{t("Crop records, the agri-input marketplace, and order tracking")}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Interactive Crop Diary")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Register crops by season (Kharif, Rabi, Zaid), crop variety, sowing date, and farm acreage. Review expected harvest dates and crop stages.")}{' '}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Live Input Marketplace")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Browse shop listings by category, price, and stock status. Send enquiries or place orders.")}{' '}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Farmer Input Requirements")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Submit input requirements with quantities, crop details, and the date you need them.")}{' '}</p>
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
              <h2 className="text-xl font-bold text-slate-900">{t("Agricultural Shop Owner Workspace")}</h2>
              <p className="text-xs text-slate-500">{t("Products, inventory, enquiries, and sales")}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Demand Forecasting · Coming Soon")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Live sales analytics are available now. Demand forecasting and AI recommendations are planned.")}{' '}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Low-Stock and Expiry Alerts")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Review current stock, low-stock warnings, and expiring batches.")}{' '}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Enquiries and Order Summaries")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Convert inbound enquiries to orders and print order summaries. GST invoices are deferred pending verified tax information.")}{' '}</p>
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
              <h2 className="text-xl font-bold text-slate-900">{t("Platform Command Center")}</h2>
              <p className="text-xs text-slate-500">{t("Shop verification, account administration, and platform analytics")}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Dealer Verification Workflow")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Review shop applications and dealer license details. Record approval or rejection.")}{' '}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Regional Macro Intelligence")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("View recorded crop acreage by district, order activity, and product distribution.")}{' '}</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">{t("Dataset Management · Coming Soon")}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{t("Dataset management and model retraining are planned for a future phase.")}{' '}</p>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div className="text-center pt-8">
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 shadow-md transition-all"
          >
            <span>{t("Register Your Account Today")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
