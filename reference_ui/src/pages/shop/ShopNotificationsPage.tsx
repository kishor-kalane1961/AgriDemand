import React from 'react';
import { Bell, Sparkles, AlertTriangle, Package, MessageSquare } from 'lucide-react';

export const ShopNotificationsPage: React.FC = () => {
  const alerts = [
    {
      id: 'alert-1',
      title: 'High Demand Surge Detected',
      desc: '184 farmers registered Soybean crops in Baramati taluka. Seed demand expected to jump +42%.',
      time: '15m ago',
      type: 'ai'
    },
    {
      id: 'alert-2',
      title: 'Low Stock Alert: Neem Coated Urea',
      desc: 'Current warehouse stock has dipped to 28 bags (safety buffer is 50 bags).',
      time: '1h ago',
      type: 'warning'
    },
    {
      id: 'alert-3',
      title: 'New Inbound Farmer Enquiry',
      desc: 'Sanjay Jagtap requested quotation for 15 bags of IFFCO Urea.',
      time: '3h ago',
      type: 'enquiry'
    },
    {
      id: 'alert-4',
      title: 'New Order Received #AGRI-ORD-2026-103',
      desc: 'Dnyaneshwar Shinde placed counter pickup booking for ₹1,596.',
      time: '5h ago',
      type: 'order'
    }
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Shop Notifications & Early Signals</h1>
        <p className="text-xs text-slate-500">Real-time alerts on inbound farmer enquiries, order arrivals, and demand surges.</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm divide-y divide-slate-100">
        {alerts.map((a) => (
          <div key={a.id} className="py-4 flex items-start gap-4 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700 shrink-0 mt-0.5">
              {a.type === 'ai' ? <Sparkles className="w-4 h-4 text-purple-600" /> :
               a.type === 'warning' ? <AlertTriangle className="w-4 h-4 text-rose-600" /> :
               a.type === 'enquiry' ? <MessageSquare className="w-4 h-4 text-amber-600" /> :
               <Package className="w-4 h-4 text-emerald-600" />}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-0.5">
                <h3 className="font-bold text-slate-900">{a.title}</h3>
                <span className="text-[11px] text-slate-400">{a.time}</span>
              </div>
              <p className="text-slate-600 leading-relaxed">{a.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
