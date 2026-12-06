import { useI18n } from '../../i18n/locale'
import { ChevronRight } from 'lucide-react'
import { Suspense, useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { Navbar } from '../common/Navbar'
import { Sidebar } from '../common/Sidebar'
import { NotificationProvider } from '../notifications/NotificationInbox'

export function DashboardLayout() {
  const { t } = useI18n()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const [portal, page] = pathname.split('/').filter(Boolean)
  const portalLabel = portal === 'shop' ? 'Shop Owner' : portal === 'admin' ? 'Admin' : 'Farmer'

  useEffect(() => {
    if (!mobileOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileOpen])

  const layout = (
    <div className="ui-shell">
      <Navbar portalMenu={{ open: mobileOpen, onToggle: () => setMobileOpen((open) => !open) }} />
      <div className="flex min-w-0">
        {mobileOpen && (
          <button
            type="button"
            aria-label={t("Close sidebar")}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-[var(--ui-header-height)] z-10 bg-slate-900/40 lg:hidden"
          />
        )}
        <Sidebar
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onCollapse={() => setCollapsed((value) => !value)}
          onClose={() => setMobileOpen(false)}
        />
        <main className="ui-content flex-1">
          <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-sm font-medium text-slate-500" aria-label={t("Breadcrumb")}>
            <Link to="/" className="hover:text-emerald-700">{t("Home")}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to={`/${portal}/dashboard`} className="hover:text-emerald-700">{t(portalLabel)}</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span className="font-semibold capitalize text-slate-800" aria-current="page">{t(page?.replaceAll('-', ' '))}</span>
          </nav>
          <Suspense fallback={<p role="status" className="text-sm text-slate-600">{t("Loading page…")}</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
  return portal === 'farmer' || portal === 'shop'
    ? <NotificationProvider key={portal} scope={portal}>{layout}</NotificationProvider>
    : layout
}
