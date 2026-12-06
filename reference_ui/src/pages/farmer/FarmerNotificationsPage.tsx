import React from 'react';
import { Badge } from '../../components/common/Badge';
import { Bell, CheckCircle2, Clock, Sparkles } from 'lucide-react';

export const FarmerNotificationsPage: React.FC = () => {
  const notifications = [
    {
      id: 'notif-1',
      title: 'Order Status Update #AGRI-ORD-2026-102',
      desc: 'Your Bayer Confidor Insecticide order is currently processing and scheduled for delivery.',
      time: 'Today, 02:30 PM',
      type: 'order'
    },
    {
      id: 'notif-2',
      title: 'New Shop Quote Received',
      desc: 'Kisan Krishi Seva Kendra responded to your DAP Fertilizer requirement with ₹1,350/bag quote.',
      time: 'Yesterday, 04:15 PM',
      type: 'quote'
    },
    {
      id: 'notif-3',
      title: 'AI Crop Advisory: Sucking Pest Prevention',
      desc: 'Optimal weather window for Confidor foliar application on your Bt Cotton crop.',
      time: '2 days ago',
      type: 'ai'
    }
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Farmer Notifications</h1>
        <p className="text-xs text-slate-500">Alerts regarding order fulfillment, shop quotes, and crop protection.</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm divide-y divide-slate-100">
        {notifications.map((n) => (
          <div key={n.id} className="py-4 flex items-start gap-4 text-xs">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 shrink-0 mt-0.5">
              {n.type === 'ai' ? <Sparkles className="w-4 h-4 text-purple-600" /> : <Bell className="w-4 h-4 text-emerald-600" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-0.5">
                <h3 className="font-bold text-slate-900">{n.title}</h3>
                <span className="text-[11px] text-slate-400">{n.time}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{n.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
