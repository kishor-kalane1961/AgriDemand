import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Sprout,
  Menu,
  X,
  Bell,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Sparkles,
  Search
} from 'lucide-react';
import { Badge } from './Badge';

export const Navbar: React.FC = () => {
  const { user, role, isAuthenticated, logout, loginAs } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    navigate('/login');
  };

  const getDashboardRoute = () => {
    if (role === 'FARMER') return '/farmer/dashboard';
    if (role === 'SHOP_OWNER') return '/shop/dashboard';
    if (role === 'ADMIN') return '/admin/dashboard';
    return '/login';
  };

  const notificationsList = [
    { id: 1, title: 'Early Demand Alert', desc: 'Soybean seed searches +58% in Baramati', time: '10m ago', unread: true },
    { id: 2, title: 'Order Update #102', desc: 'Dispatched with delivery executive', time: '1h ago', unread: true },
    { id: 3, title: 'Crop Advisory', desc: 'Optimal time for basal DAP application', time: '3h ago', unread: false },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-green-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
                <Sprout className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-extrabold tracking-tight text-slate-900">AgriDemand</span>
                  <span className="text-xs font-black uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 tracking-wider">AI</span>
                </div>
                <span className="text-[10px] font-medium text-slate-500 leading-none">Smart Demand Intelligence</span>
              </div>
            </Link>

            {/* Public Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              <Link
                to="/"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/' ? 'text-emerald-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Home
              </Link>
              <Link
                to="/features"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/features' ? 'text-emerald-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Features
              </Link>
              <Link
                to="/how-it-works"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/how-it-works' ? 'text-emerald-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                How It Works
              </Link>
              <Link
                to="/about"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/about' ? 'text-emerald-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                About
              </Link>
              <Link
                to="/contact"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/contact' ? 'text-emerald-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Contact
              </Link>
            </nav>
          </div>

          {/* Right Action Icons & User Controls */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                {/* Direct Dashboard Link */}
                <Link
                  to={getDashboardRoute()}
                  className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                >
                  <span>My Dashboard</span>
                  <Badge variant="success" size="sm">
                    {role.replace('_', ' ')}
                  </Badge>
                </Link>

                {/* Notifications Popover */}
                <div className="relative">
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg relative transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-600 rounded-full ring-2 ring-white animate-pulse" />
                  </button>

                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 uppercase">Recent Alerts</span>
                        <span className="text-[10px] text-emerald-600 font-semibold cursor-pointer">Mark all read</span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {notificationsList.map((n) => (
                          <div key={n.id} className="p-3 hover:bg-slate-50 transition-colors cursor-pointer">
                            <div className="flex items-center justify-between text-xs font-semibold text-slate-900 mb-0.5">
                              <span>{n.title}</span>
                              <span className="text-[10px] text-slate-400 font-normal">{n.time}</span>
                            </div>
                            <p className="text-xs text-slate-600">{n.desc}</p>
                          </div>
                        ))}
                      </div>
                      <div className="px-4 pt-2 border-t border-slate-100 text-center">
                        <Link
                          to={role === 'FARMER' ? '/farmer/notifications' : role === 'SHOP_OWNER' ? '/shop/notifications' : '/admin/dashboard'}
                          onClick={() => setNotificationsOpen(false)}
                          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                        >
                          View all notifications
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
                  >
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-200" />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                        {user.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="hidden lg:block text-left text-xs">
                      <div className="font-semibold text-slate-900 leading-tight">{user.name}</div>
                      <div className="text-[10px] text-slate-500 capitalize">{role.toLowerCase().replace('_', ' ')}</div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      </div>

                      <Link
                        to={role === 'FARMER' ? '/farmer/profile' : role === 'SHOP_OWNER' ? '/shop/profile' : '/admin/dashboard'}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span>My Profile</span>
                      </Link>

                      <Link
                        to={getDashboardRoute()}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        <Sparkles className="w-4 h-4 text-emerald-500" />
                        <span>Portal Dashboard</span>
                      </Link>

                      <div className="border-t border-slate-100 my-1" />

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm hover:shadow transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 animate-in slide-in-from-top duration-200">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            Home
          </Link>
          <Link
            to="/features"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            Features
          </Link>
          <Link
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            How It Works
          </Link>
          <Link
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            About
          </Link>
          <Link
            to="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            Contact
          </Link>

          {isAuthenticated ? (
            <div className="pt-3 border-t border-slate-200">
              <Link
                to={getDashboardRoute()}
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-sm shadow-sm"
              >
                Go to {role.replace('_', ' ')} Dashboard
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="mt-2 block w-full text-center px-4 py-2 rounded-lg border border-slate-200 text-rose-600 font-semibold text-sm"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-200 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg border border-slate-300 text-slate-700 font-medium text-sm"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded-lg bg-emerald-600 text-white font-medium text-sm"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
