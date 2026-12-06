import { useI18n } from '../../i18n/locale'
import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Store, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Badge } from '../../components/common/Badge';

export const RegistrationPage: React.FC = () => {
  const { t } = useI18n()
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-3xl mx-auto w-full text-center space-y-3 mb-10">
        <Badge variant="success" size="md">{t("Join AgriDemand")}{' '}</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">{t("Select Your Registration Type")}{' '}</h1>
        <p className="text-sm text-slate-600">{t("Whether you cultivate crops or operate an agricultural input dealership, we have a customized workspace for you.")}{' '}</p>
      </div>

      <div className="max-w-3xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Card 1: Farmer */}
        <div className="ui-card ui-card-interactive flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-6 shadow-sm">
              <Sprout className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{t("Farmer")}</h2>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">{t("Manage your farm, crops, products and orders.")}{' '}</p>

            <ul className="space-y-3 text-[15px] text-slate-600 mb-8">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t("Register Kharif, Rabi, and Zaid crops")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t("Browse products and current shop stock")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t("Record input requirements and quantities")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t("Track orders and view in-app notifications")}</span>
              </li>
            </ul>
          </div>

          <Link
            to="/register/farmer"
            className="ui-button ui-button-primary w-full"
          >
            <span>{t("Register as Farmer")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Card 2: Agricultural Shop Owner */}
        <div className="ui-card ui-card-interactive flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-6 shadow-sm">
              <Store className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{t("Agricultural Shop Owner")}</h2>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">{t("Manage products, inventory, enquiries, and sales.")}{' '}</p>

            <ul className="space-y-3 text-[15px] text-slate-600 mb-8">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{t("Track inventory, low stock & expiring lots")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{t("Review completed sales and revenue trends")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{t("Respond to inquiries and print order summaries")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{t("Receive in-app enquiries and stock alerts")}</span>
              </li>
            </ul>
          </div>

          <Link
            to="/register/shop"
            className="ui-button ui-button-primary w-full"
          >
            <span>{t("Register as Shop Owner")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="mt-8 text-center text-[15px] text-slate-600">{t("Already registered?")}{' '}
        <Link to="/login" className="font-bold text-emerald-700 hover:text-emerald-800">{t("Sign In Here")}{' '}</Link>
      </div>
    </div>
  );
};
