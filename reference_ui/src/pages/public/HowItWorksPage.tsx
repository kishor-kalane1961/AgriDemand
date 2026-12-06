import React from 'react';
import { Link } from 'react-router-dom';
import {
  DemandPipelineVisual,
  DemandComparisonChart
} from '../../components/common/SimpleCharts';
import { Badge } from '../../components/common/Badge';
import {
  ArrowRight,
  Database,
  BrainCircuit,
  TrendingUp,
  Cpu,
  Layers,
  Sprout,
  Store,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="success" size="md" className="mb-3">
            Demand Science Architecture
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            How AgriDemand AI Transforms Agricultural Forecasting
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Conventional retail software relies solely on completed POS sales invoices—reacting only after shortages occur. AgriDemand AI captures <strong>early demand signals</strong> before sowing begins.
          </p>
        </div>

        {/* The 6-Stage Visual Workflow */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-slate-900">The 6-Stage Demand Intelligence Pipeline</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              From the farmer's initial crop registration on mobile to timely fertilizer inventory arrival at the local APMC mandi.
            </p>
          </div>
          <DemandPipelineVisual />
        </div>

        {/* Deep Dive Section: Why Early Signals Matter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <Badge variant="purple" size="md">
              Agronomic Machine Learning Model
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Turning Pre-Sowing Farmer Activities into Forward Demand Predictors
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              When farmers register 6 acres of Soybean or 4 acres of Bt Cotton, their agronomic input schedule is mathematically predictable:
            </p>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700">
              <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 mt-0.5">
                  <Sprout className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-slate-900 block font-semibold">T-0 Days (Sowing Window):</strong>
                  Seed demand surges based on registered acreage, seed treatment fungicides (Saaf, Thiram), and basal DAP/NPK requirements.
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="p-1.5 rounded-lg bg-blue-100 text-blue-700 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-slate-900 block font-semibold">T+25 to 35 Days (Vegetative Growth):</strong>
                  Nitrogen top-dressing triggers widespread Neem Coated Urea requirements, coupled with sucking pest insecticides (Confidor, Ampligo).
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200">
                <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700 mt-0.5">
                  <BrainCircuit className="w-4 h-4" />
                </div>
                <div>
                  <strong className="text-slate-900 block font-semibold">T+55 to 70 Days (Flowering & Pod Setting):</strong>
                  Potash applications, crop bio-stimulants, and pod borer mitigations.
                </div>
              </div>
            </div>
          </div>

          <div>
            <DemandComparisonChart data={[]} productName="Soybean Seeds JS-335" />
          </div>
        </div>

        {/* Technical Architecture Ready for Spring Boot */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12">
          <div className="max-w-3xl">
            <span className="text-emerald-400 font-mono text-xs font-bold uppercase tracking-wider">
              System Engineering & Integration
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold mt-1 text-white">
              Production Architecture Prepared for Spring Boot + PostgreSQL
            </h3>
            <p className="mt-3 text-slate-300 text-sm leading-relaxed">
              The front-end client communicates through a dedicated REST services abstraction layer. Services isolate all role endpoints (`/api/v1/farmers`, `/api/v1/shops`, `/api/v1/forecasts`, `/api/v1/admin/datasets`) ensuring zero code rework when the Java backend is connected.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8 pt-8 border-t border-slate-800">
            <div>
              <div className="text-emerald-400 font-bold text-lg mb-1">React + TypeScript</div>
              <p className="text-xs text-slate-400">Strictly typed contracts matching Spring Boot DTO entities and JPA models.</p>
            </div>
            <div>
              <div className="text-emerald-400 font-bold text-lg mb-1">Decoupled API Client</div>
              <p className="text-xs text-slate-400">Single switch configuration toggles between local offline demo cache and live Spring Boot REST endpoints.</p>
            </div>
            <div>
              <div className="text-emerald-400 font-bold text-lg mb-1">ML Pipeline Ingestion</div>
              <p className="text-xs text-slate-400">Admin dataset controller designed for automated Python/Scikit-Learn model retraining triggers.</p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-white font-bold text-xs hover:bg-emerald-400 transition-colors"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs hover:bg-slate-700 transition-colors"
            >
              <span>Explore Portal Demo</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
