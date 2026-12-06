import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  LayoutDashboard,
  User,
  Sprout,
  ShoppingBag,
  FileQuestion,
  Package,
  Sparkles,
  Bell,
  Settings,
  LogOut,
  Store,
  Layers,
  Boxes,
  AlertTriangle,
  Clock,
  MessageSquare,
  TrendingUp,
  Receipt,
  BarChart3,
  Users,
  ShieldCheck,
  FolderKanban,
  ChevronLeft,
  ChevronRight,
  Database
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: any;
  badge?: string | number;
  badgeColor?: string;
}

export const Sidebar: React.FC = () => {
  const { role, logout, user } = useAuth();
  const { crops, orders, requirements, enquiries, products, shops } = useData();
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Farmer Navigation
  const farmerItems: NavItem[] = [
    { label: 'Dashboard', path: '/farmer/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', path: '/farmer/profile', icon: User },
    { label: 'My Crops', path: '/farmer/crops', icon: Sprout, badge: crops.length },
    { label: 'Products', path: '/farmer/products', icon: ShoppingBag },
    { label: 'My Requirements', path: '/farmer/requirements', icon: FileQuestion, badge: requirements.length },
    { label: 'Orders', path: '/farmer/orders', icon: Package, badge: orders.length },
    { label: 'AI Insights', path: '/farmer/ai-insights', icon: Sparkles, badge: 'New', badgeColor: 'bg-emerald-100 text-emerald-800' },
    { label: 'Notifications', path: '/farmer/notifications', icon: Bell },
    { label: 'Settings', path: '/farmer/settings', icon: Settings },
  ];

  // Shop Owner Navigation
  const lowStockCount = products.filter((p) => p.status === 'Low Stock' || p.status === 'Out of Stock').length;
  const pendingEnquiriesCount = enquiries.filter((e) => e.status === 'Pending').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;

  const shopItems: NavItem[] = [
    { label: 'Dashboard', path: '/shop/dashboard', icon: LayoutDashboard },
    { label: 'Shop Profile', path: '/shop/profile', icon: Store },
    { label: 'Products', path: '/shop/products', icon: Layers, badge: products.length },
    { label: 'Inventory', path: '/shop/inventory', icon: Boxes },
    { label: 'Low Stock', path: '/shop/low-stock', icon: AlertTriangle, badge: lowStockCount || undefined, badgeColor: 'bg-rose-100 text-rose-800' },
    { label: 'Expiry Tracking', path: '/shop/expiry', icon: Clock },
    { label: 'Farmer Enquiries', path: '/shop/enquiries', icon: MessageSquare, badge: pendingEnquiriesCount || undefined, badgeColor: 'bg-amber-100 text-amber-800' },
    { label: 'Orders', path: '/shop/orders', icon: Package, badge: pendingOrdersCount || undefined, badgeColor: 'bg-emerald-100 text-emerald-800' },
    { label: 'Sales', path: '/shop/sales', icon: TrendingUp },
    { label: 'Invoices', path: '/shop/invoices', icon: Receipt },
    { label: 'Demand Forecast', path: '/shop/forecast', icon: BarChart3, badge: 'ML', badgeColor: 'bg-purple-100 text-purple-800 font-bold' },
    { label: 'AI Recommendations', path: '/shop/ai-recommendations', icon: Sparkles, badge: 'AI', badgeColor: 'bg-emerald-100 text-emerald-800' },
    { label: 'Analytics', path: '/shop/analytics', icon: TrendingUp },
    { label: 'Notifications', path: '/shop/notifications', icon: Bell },
    { label: 'Settings', path: '/shop/settings', icon: Settings },
  ];

  // Admin Navigation
  const pendingVerificationCount = shops.filter((s) => s.verificationStatus === 'PENDING').length;

  const adminItems: NavItem[] = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Farmers', path: '/admin/farmers', icon: Users },
    { label: 'Shop Owners', path: '/admin/shops', icon: Store },
    { label: 'Shop Verification', path: '/admin/shop-verification', icon: ShieldCheck, badge: pendingVerificationCount || undefined, badgeColor: 'bg-amber-100 text-amber-800' },
    { label: 'Products', path: '/admin/products', icon: Layers },
    { label: 'Categories', path: '/admin/categories', icon: FolderKanban },
    { label: 'Orders', path: '/admin/orders', icon: Package },
    { label: 'Platform Analytics', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Datasets', path: '/admin/datasets', icon: Database, badge: 'ML' },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const currentItems = role === 'FARMER' ? farmerItems : role === 'SHOP_OWNER' ? shopItems : adminItems;

  return (
    <aside
      className={`bg-white border-r border-slate-200 transition-all duration-300 flex flex-col justify-between shrink-0 h-[calc(100vh-41px)] sticky top-[41px] z-20 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Sidebar Header & User Profile Preview */}
      <div>
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          {!collapsed && (
            <div className="overflow-hidden">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                {role === 'FARMER' ? 'Farmer Portal' : role === 'SHOP_OWNER' ? 'Agri Retail Portal' : 'Admin Command'}
              </span>
              <span className="text-sm font-bold text-slate-900 truncate block">
                {user?.name || 'Authorized Portal'}
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar width"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation list */}
        <nav className="p-2 space-y-0.5 overflow-y-auto max-h-[calc(100vh-170px)]">
          {currentItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={collapsed ? item.label : undefined}
                className={({ isActive: active }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative ${
                    active || isActive
                      ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-sm'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  } ${collapsed ? 'justify-center' : ''}`
                }
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-emerald-700' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                {!collapsed && (
                  <span className="flex-1 truncate text-left">{item.label}</span>
                )}
                {!collapsed && item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      item.badgeColor || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Logout button at bottom */}
      <div className="p-2 border-t border-slate-100">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Sign out of current account"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};
