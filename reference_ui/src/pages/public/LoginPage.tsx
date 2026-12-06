import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { Sprout, Store, ShieldCheck, Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Badge } from '../../components/common/Badge';

export const LoginPage: React.FC = () => {
  const { login, loginAs } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('FARMER');
  const [email, setEmail] = useState('farmer@agridemand.ai');
  const [password, setPassword] = useState('agri1234');
  const [rememberMe, setRememberMe] = useState(true);

  // Sync sample credentials on role change
  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'FARMER') {
      setEmail('farmer@agridemand.ai');
      setPassword('farmer123');
    } else if (role === 'SHOP_OWNER') {
      setEmail('shop@agridemand.ai');
      setPassword('shop123');
    } else if (role === 'ADMIN') {
      setEmail('admin@agridemand.ai');
      setPassword('admin123');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(email, selectedRole);
    if (success) {
      if (selectedRole === 'FARMER') navigate('/farmer/dashboard');
      else if (selectedRole === 'SHOP_OWNER') navigate('/shop/dashboard');
      else if (selectedRole === 'ADMIN') navigate('/admin/dashboard');
    }
  };

  const handleDirectDemoLogin = (role: UserRole) => {
    loginAs(role);
    if (role === 'FARMER') navigate('/farmer/dashboard');
    else if (role === 'SHOP_OWNER') navigate('/shop/dashboard');
    else if (role === 'ADMIN') navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-emerald-600/30">
          <Sprout className="w-7 h-7" />
        </div>
        <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Welcome to AgriDemand AI
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Select your portal role to access your personalized workspace.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-slate-200">
          {/* Role selection tab bar */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 text-center">
              Login As
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => handleRoleChange('FARMER')}
                className={`flex flex-col items-center py-2 px-1 rounded-lg text-xs font-semibold transition-all ${
                  selectedRole === 'FARMER'
                    ? 'bg-white text-emerald-700 shadow-sm border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sprout className="w-4 h-4 mb-0.5" />
                <span>Farmer</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('SHOP_OWNER')}
                className={`flex flex-col items-center py-2 px-1 rounded-lg text-xs font-semibold transition-all ${
                  selectedRole === 'SHOP_OWNER'
                    ? 'bg-white text-amber-700 shadow-sm border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Store className="w-4 h-4 mb-0.5" />
                <span>Shop Owner</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('ADMIN')}
                className={`flex flex-col items-center py-2 px-1 rounded-lg text-xs font-semibold transition-all ${
                  selectedRole === 'ADMIN'
                    ? 'bg-white text-sky-700 shadow-sm border border-slate-200/60'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-4 h-4 mb-0.5" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="name@agridemand.ai"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-2.5 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="text-slate-600">Remember me</span>
              </label>

              <Link to="/forgot-password" className="text-emerald-700 hover:text-emerald-800 font-medium">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-md text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all"
            >
              <span>Login as {selectedRole.replace('_', ' ')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick 1-Click Persona Access Box */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <div className="text-[11px] font-semibold text-slate-400 text-center uppercase tracking-wider mb-2.5">
              1-Click Instant Demo Login
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleDirectDemoLogin('FARMER')}
                className="p-2 text-center rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors font-medium"
              >
                Ramesh (Farmer)
              </button>
              <button
                type="button"
                onClick={() => handleDirectDemoLogin('SHOP_OWNER')}
                className="p-2 text-center rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors font-medium"
              >
                Kishan (Shop)
              </button>
              <button
                type="button"
                onClick={() => handleDirectDemoLogin('ADMIN')}
                className="p-2 text-center rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 transition-colors font-medium"
              >
                Arvind (Admin)
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-600">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-emerald-700 hover:text-emerald-800">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
