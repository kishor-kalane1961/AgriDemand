import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Store, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Badge } from '../../components/common/Badge';

export const RegisterSelectPage: React.FC = () => {
  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-3xl mx-auto w-full text-center space-y-3 mb-10">
        <Badge variant="success" size="md">
          Join AgriDemand AI
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Select Your Registration Type
        </h1>
        <p className="text-sm text-slate-600">
          Whether you cultivate crops or operate an agricultural input dealership, we have a customized workspace for you.
        </p>
      </div>

      <div className="max-w-3xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Card 1: Farmer */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-md hover:shadow-xl hover:border-emerald-500 transition-all flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-6 shadow-sm">
              <Sprout className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Farmer</h2>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Manage your farm, crops, products and orders.
            </p>

            <ul className="space-y-3 text-xs text-slate-600 mb-8">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Register Kharif, Rabi, and Zaid crops</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Search verified inputs in nearby shops</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Broadcast urgent quantity requirements</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>AI crop stage advisories & order tracking</span>
              </li>
            </ul>
          </div>

          <Link
            to="/register/farmer"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
          >
            <span>Register as Farmer</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Card 2: Agricultural Shop Owner */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-md hover:shadow-xl hover:border-amber-500 transition-all flex flex-col justify-between">
          <div>
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-6 shadow-sm">
              <Store className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Agricultural Shop Owner</h2>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              Manage products, inventory, sales and demand forecasting.
            </p>

            <ul className="space-y-3 text-xs text-slate-600 mb-8">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Track inventory, low stock & expiring lots</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>ML Demand Forecasts powered by farmer signals</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Respond to inquiries & print tax invoices</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Proactive AI reorder recommendations</span>
              </li>
            </ul>
          </div>

          <Link
            to="/register/shop"
            className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition-all"
          >
            <span>Register as Shop Owner</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="mt-8 text-center text-xs text-slate-600">
        Already registered?{' '}
        <Link to="/login" className="font-bold text-emerald-700 hover:text-emerald-800">
          Sign In Here
        </Link>
      </div>
    </div>
  );
};
