import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Sprout, Store, ShieldCheck, Globe, RotateCcw } from 'lucide-react';

export const QuickRoleSwitch: React.FC = () => {
  const { role, loginAs, user } = useAuth();
  const { resetAllData } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  const handleRoleSwitch = (targetRole: 'GUEST' | 'FARMER' | 'SHOP_OWNER' | 'ADMIN') => {
    loginAs(targetRole);
    if (targetRole === 'GUEST') {
      navigate('/');
    } else if (targetRole === 'FARMER') {
      navigate('/farmer/dashboard');
    } else if (targetRole === 'SHOP_OWNER') {
      navigate('/shop/dashboard');
    } else if (targetRole === 'ADMIN') {
      navigate('/admin/dashboard');
    }
  };

  return (
    <div className="bg-slate-900 text-slate-200 border-b border-slate-800 text-xs py-1.5 px-4 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            AgriDemand AI
          </span>
          <span className="text-slate-500 hidden sm:inline">|</span>
          <span className="text-slate-400 hidden sm:inline">Interactive Prototype Demo</span>
        </div>

        {/* Persona quick switch buttons */}
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-0.5">
          <span className="text-slate-400 font-medium mr-1 hidden md:inline">Switch Persona:</span>

          <button
            onClick={() => handleRoleSwitch('GUEST')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
              role === 'GUEST' && location.pathname === '/'
                ? 'bg-emerald-600 text-white font-medium shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Switch to Public Landing Page"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Public</span>
          </button>

          <button
            onClick={() => handleRoleSwitch('FARMER')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
              role === 'FARMER'
                ? 'bg-emerald-600 text-white font-medium shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Switch to Ramesh Patel (Farmer)"
          >
            <Sprout className="w-3.5 h-3.5 text-emerald-400" />
            <span>Farmer (Ramesh)</span>
          </button>

          <button
            onClick={() => handleRoleSwitch('SHOP_OWNER')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
              role === 'SHOP_OWNER'
                ? 'bg-emerald-600 text-white font-medium shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Switch to Kishan Rao (Shop Owner)"
          >
            <Store className="w-3.5 h-3.5 text-amber-400" />
            <span>Shop (Kisan Seva)</span>
          </button>

          <button
            onClick={() => handleRoleSwitch('ADMIN')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
              role === 'ADMIN'
                ? 'bg-emerald-600 text-white font-medium shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Switch to Admin (Platform Ops)"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
            <span>Admin</span>
          </button>

          <button
            onClick={resetAllData}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800/80 text-slate-400 hover:text-rose-400 hover:bg-slate-700 transition-colors ml-1"
            title="Reset All Mock Data to Initial State"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden lg:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
