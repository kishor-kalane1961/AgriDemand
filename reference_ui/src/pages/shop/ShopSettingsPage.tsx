import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { Bell, Store, Shield, Save } from 'lucide-react';

export const ShopSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [autoReorderAlert, setAutoReorderAlert] = useState(true);
  const [whatsappEnquiry, setWhatsappEnquiry] = useState(true);
  const [gstAutoPrint, setGstAutoPrint] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Shop operational settings saved successfully.', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Shop Operating Settings</h1>
        <p className="text-xs text-slate-500">Configure automated demand alerts and inventory triggers.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 text-xs">
        <div>
          <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-600" />
            <span>Demand Telemetry & Order Alerts</span>
          </h3>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
              <div>
                <div className="font-semibold text-slate-800">Proactive High Demand Warnings</div>
                <div className="text-[11px] text-slate-500">Notify immediately when local crop declarations exceed 200 acres</div>
              </div>
              <input
                type="checkbox"
                checked={autoReorderAlert}
                onChange={(e) => setAutoReorderAlert(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
              <div>
                <div className="font-semibold text-slate-800">Instant WhatsApp Alerts for Farmer Enquiries</div>
                <div className="text-[11px] text-slate-500">Receive new inquiry details directly on your mobile</div>
              </div>
              <input
                type="checkbox"
                checked={whatsappEnquiry}
                onChange={(e) => setWhatsappEnquiry(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
              <div>
                <div className="font-semibold text-slate-800">Automatic GST Invoice Generation</div>
                <div className="text-[11px] text-slate-500">Attach formatted tax invoices to completed counter orders</div>
              </div>
              <input
                type="checkbox"
                checked={gstAutoPrint}
                onChange={(e) => setGstAutoPrint(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
