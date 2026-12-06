import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { Settings, Bell, Lock, Globe, Save } from 'lucide-react';

export const FarmerSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [language, setLanguage] = useState('English');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Preferences updated successfully.', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Farmer Settings</h1>
        <p className="text-xs text-slate-500">Configure alert channels and language preferences.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 text-xs">
        <div>
          <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Bell className="w-4 h-4 text-emerald-600" />
            <span>Notification Preferences</span>
          </h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
              <div>
                <div className="font-semibold text-slate-800">WhatsApp Crop Advisories & Order Updates</div>
                <div className="text-[11px] text-slate-500">Receive instant updates directly on WhatsApp</div>
              </div>
              <input
                type="checkbox"
                checked={whatsappAlerts}
                onChange={(e) => setWhatsappAlerts(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl cursor-pointer">
              <div>
                <div className="font-semibold text-slate-800">SMS Alerts for Shop Quotes</div>
                <div className="text-[11px] text-slate-500">Get SMS when local retailers quote on requirements</div>
              </div>
              <input
                type="checkbox"
                checked={smsAlerts}
                onChange={(e) => setSmsAlerts(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-600" />
            <span>Preferred Language</span>
          </h3>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
          >
            <option value="English">English</option>
            <option value="Marathi">मराठी (Marathi)</option>
            <option value="Hindi">हिन्दी (Hindi)</option>
          </select>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
