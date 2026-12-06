import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { Settings, BrainCircuit, ShieldCheck, Database, Save, RotateCcw } from 'lucide-react';
import { useData } from '../../context/DataContext';

export const AdminSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const { resetAllData } = useData();

  const [farmerAcreageWeight, setFarmerAcreageWeight] = useState(0.45);
  const [searchVelocityWeight, setSearchVelocityWeight] = useState(0.30);
  const [posHistoryWeight, setPosHistoryWeight] = useState(0.25);
  const [autoVerifyThreshold, setAutoVerifyThreshold] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Platform ML configuration updated successfully.', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">System & ML Configuration</h1>
        <p className="text-xs text-slate-500">Tune spatial weights for early demand signals and security audits.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 text-xs">
        {/* ML Weights Tuning */}
        <div>
          <h3 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-purple-600" />
            <span>Demand Model Signal Weightings</span>
          </h3>
          <p className="text-slate-500 text-[11px] mb-4">
            Adjust how much influence each signal has on the final ML Demand Prediction curve:
          </p>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between font-semibold text-slate-800 mb-1">
                <span>Farmer Pre-Sowing Crop Acreage Weight:</span>
                <span className="font-mono text-purple-700">{(farmerAcreageWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.05"
                value={farmerAcreageWeight}
                onChange={(e) => setFarmerAcreageWeight(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-800 mb-1">
                <span>Marketplace Input Search Velocity Weight:</span>
                <span className="font-mono text-purple-700">{(searchVelocityWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.6"
                step="0.05"
                value={searchVelocityWeight}
                onChange={(e) => setSearchVelocityWeight(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-800 mb-1">
                <span>Historical Counter POS Sales Weight:</span>
                <span className="font-mono text-purple-700">{(posHistoryWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.5"
                step="0.05"
                value={posHistoryWeight}
                onChange={(e) => setPosHistoryWeight(Number(e.target.value))}
                className="w-full accent-purple-600"
              />
            </div>
          </div>
        </div>

        {/* Verification Rules */}
        <div className="pt-4 border-t border-slate-100">
          <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Verification Controls</span>
          </h3>

          <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
            <div>
              <div className="font-semibold text-slate-800">Enforce Mandatory APMC License Attachment</div>
              <div className="text-[11px] text-slate-500">Require PDF seed dealer certification before review submission</div>
            </div>
            <input
              type="checkbox"
              checked={autoVerifyThreshold}
              onChange={(e) => setAutoVerifyThreshold(e.target.checked)}
              className="w-4 h-4 text-emerald-600 rounded"
            />
          </label>
        </div>

        {/* Reset Mock Data */}
        <div className="pt-4 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-4">
            <div>
              <div className="font-bold text-rose-900">Reset System Mock Data</div>
              <div className="text-[11px] text-rose-700">Clear all local storage changes and restore initial seed demo data</div>
            </div>
            <button
              type="button"
              onClick={resetAllData}
              className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm transition-colors shrink-0 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Database</span>
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
