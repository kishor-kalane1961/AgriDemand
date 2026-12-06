import { useI18n } from '../../i18n/locale'
import { LogOut, Menu, Sprout, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { dashboardByRole } from '../../types/auth'
import { LanguagePicker } from './LanguagePicker'
import { NotificationBell } from '../notifications/NotificationInbox'

const links = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

interface PortalMenu {
  open: boolean
  onToggle: () => void
}

export function Navbar({ portalMenu }: { portalMenu?: PortalMenu }) {
  const { t } = useI18n()
  const [publicMenuOpen, setPublicMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const menuOpen = portalMenu?.open ?? publicMenuOpen
  const closePublicMenu = () => setPublicMenuOpen(false)

  function signOut() {
    logout()
    closePublicMenu()
    navigate('/login', { replace: true })
  }

  const navigation = links.map(({ to, label }) => (
    <NavLink
      key={to}
      to={to}
      end
      onClick={closePublicMenu}
      className={({ isActive }) =>
        isActive ? 'font-semibold text-emerald-700' : 'font-medium text-slate-600 hover:text-emerald-700'
      }
    >
      {t(label)}
    </NavLink>
  ))

  const actions = user ? (
    <>
      <Link to={dashboardByRole[user.role]} onClick={closePublicMenu} className="ui-button ui-button-secondary min-w-0 max-w-[14rem]">
        <span className="truncate">{portalMenu ? user.fullName : t("Dashboard")}</span>
      </Link>
      <button aria-label={t("Sign out")} onClick={signOut} className="ui-icon-button">
        <LogOut size={17} aria-hidden="true" />
      </button>
    </>
  ) : (
    <>
      <Link to="/login" onClick={closePublicMenu} className="ui-button ui-button-secondary">{t("Login")}</Link>
      <Link to="/register" onClick={closePublicMenu} className="ui-button ui-button-primary">{t("Get Started")}{' '}</Link>
    </>
  )

  return (
    <header className="ui-topbar">
      <div className={`ui-topbar-inner ${portalMenu ? "" : "max-w-[90rem]"}`}>
        <Link to="/" onClick={closePublicMenu} className="ui-brand">
          <span className="ui-brand-mark"><Sprout size={21} aria-hidden="true" /></span>
          <span className="leading-tight text-slate-900">{t("AgriDemand")}</span>
        </Link>
        <nav aria-label={t("Main navigation")} className="hidden flex-wrap items-center gap-x-5 gap-y-2 text-[15px] lg:flex">{navigation}</nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <LanguagePicker />
          {portalMenu && user?.role !== 'ADMIN' && <NotificationBell key={pathname} />}
          <div className="hidden items-center gap-3 text-sm lg:flex">{actions}</div>
        <button
          type="button"
          aria-label={menuOpen ? t("Close navigation") : t("Open navigation")}
          aria-expanded={menuOpen}
          aria-controls={portalMenu ? 'portal-menu' : 'public-menu'}
          onClick={portalMenu?.onToggle ?? (() => setPublicMenuOpen((open) => !open))}
          className="ui-icon-button lg:!hidden"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        </div>
      </div>
      {!portalMenu && publicMenuOpen && (
        <div id="public-menu" className="space-y-4 border-t border-slate-200 px-4 py-4 text-[15px] lg:hidden">
          <nav aria-label={t("Main navigation")} className="grid gap-3">{navigation}</nav>
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        </div>
      )}
    </header>
  )
}
