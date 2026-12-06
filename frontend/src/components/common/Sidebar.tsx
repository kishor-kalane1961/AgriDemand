import { useI18n } from '../../i18n/locale'
import { AlertTriangle, BarChart3, Bell, Boxes, ClipboardList, Clock, FolderKanban, LayoutDashboard, LogOut, MessageSquare, Package, Receipt, PanelLeftClose, PanelLeftOpen, Settings, ShieldCheck, ShoppingBag, Sparkles, Sprout, Store, UserRound, Users } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { Role } from '../../types/auth'

const navigation = {
  FARMER: [
    { to: '/farmer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/farmer/profile', label: 'My Profile', icon: UserRound },
    { to: '/farmer/crops', label: 'My Crops', icon: Sprout },
    { to: '/farmer/products', label: 'Products', icon: ShoppingBag },
    { to: '/farmer/requirements', label: 'My Requirements', icon: ClipboardList },
    { to: '/farmer/orders', label: 'Orders', icon: Package },
    { to: '/farmer/ai-insights', label: 'AI Insights · Coming Soon', icon: Sparkles },
    { to: '/farmer/notifications', label: 'Notifications', icon: Bell },
    { to: '/farmer/settings', label: 'Settings', icon: Settings },
  ],
  SHOP_OWNER: [
    { to: '/shop/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/shop/profile', label: 'Shop Profile', icon: Store },
    { to: '/shop/products', label: 'Products', icon: ShoppingBag },
    { to: '/shop/inventory', label: 'Inventory', icon: Boxes },
    { to: '/shop/low-stock', label: 'Low Stock', icon: AlertTriangle },
    { to: '/shop/expiry', label: 'Expiry Tracking', icon: Clock },
    { to: '/shop/enquiries', label: 'Farmer Enquiries', icon: MessageSquare },
    { to: '/shop/orders', label: 'Orders', icon: Package },
    { to: '/shop/sales', label: 'Sales', icon: BarChart3 },
    { to: '/shop/invoices', label: 'Invoices', icon: Receipt },
    { to: '/shop/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/shop/notifications', label: 'Notifications', icon: Bell },
    { to: '/shop/settings', label: 'Settings', icon: Settings },
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: BarChart3 },
    { to: '/admin/farmers', label: 'Farmers', icon: Users },
    { to: '/admin/shops', label: 'Shop Owners', icon: Store },
    { to: '/admin/shop-verification', label: 'Shop Verification', icon: ShieldCheck },
    { to: '/admin/products', label: 'Products', icon: ShoppingBag },
    { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
    { to: '/admin/orders', label: 'Orders', icon: Package },
    { to: '/admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
    { to: '/admin/support-messages', label: 'Support messages', icon: MessageSquare },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
}

const portalLabels: Record<Role, string> = {
  FARMER: 'Farmer Portal',
  SHOP_OWNER: 'Agri Retail Portal',
  ADMIN: 'Admin Command',
}

interface SidebarProps {
  collapsed: boolean
  mobileOpen: boolean
  onCollapse: () => void
  onClose: () => void
}

export function Sidebar({ collapsed, mobileOpen, onCollapse, onClose }: SidebarProps) {
  const { t } = useI18n()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  if (!user) return null

  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose

  function signOut() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside
      id="portal-menu"
      data-collapsed={collapsed}
      className={`fixed inset-y-16 left-0 z-20 w-64 shrink-0 flex-col overflow-y-auto border-r border-slate-200 bg-white
        lg:sticky lg:inset-auto lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] ${mobileOpen ? 'flex' : 'hidden'}
        ${collapsed ? 'lg:w-16' : 'lg:w-64'}`}
    >
      <div className="flex min-h-[4.75rem] items-center justify-between gap-1 border-b border-slate-200 px-3 py-3">
        <div className={`min-w-0 rounded-xl bg-emerald-50 px-3 py-2 ${collapsed ? 'lg:hidden' : ''}`}>
          <p className="text-xs font-semibold text-emerald-800">{t(portalLabels[user.role])}</p>
          <p className="truncate text-[15px] font-bold text-slate-900">{user.fullName}</p>
        </div>
        <button
          type="button"
          aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
          aria-expanded={!collapsed}
          onClick={onCollapse}
          className={`ui-icon-button !hidden lg:!inline-grid ${collapsed ? "mx-auto" : ""}`}
        >
          <CollapseIcon size={18} />
        </button>
      </div>
      <nav aria-label={t(portalLabels[user.role])} className="flex-1 space-y-1 p-3">
        {navigation[user.role].map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={t(label)}
            title={collapsed ? t(label) : undefined}
            onClick={onClose}
            className={`ui-sidebar-link ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
          >
            <Icon size={19} className="shrink-0" aria-hidden="true" />
            <span className={collapsed ? 'lg:hidden' : ''}>{t(label)}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200 p-3">
        <button
          type="button"
          aria-label={t("Logout")}
          title={collapsed ? t("Logout") : undefined}
          onClick={signOut}
          className={`ui-sidebar-link w-full !text-rose-700 hover:!bg-rose-50 ${collapsed ? "lg:justify-center lg:px-0" : ""}`}
        >
          <LogOut size={17} className="shrink-0" aria-hidden="true" />
          <span className={collapsed ? 'lg:hidden' : ''}>{t("Logout")}</span>
        </button>
      </div>
    </aside>
  )
}
