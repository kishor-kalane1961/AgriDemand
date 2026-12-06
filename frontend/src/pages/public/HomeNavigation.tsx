import { LanguagePicker } from '../../components/common/LanguagePicker'
import { useI18n } from '../../i18n/locale'
import { LogOut, Menu, Sprout, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, type LinkProps } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { dashboardByRole } from '../../types/auth'

function scrollToRouteStart() {
  window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }))
}

export function HomeLink({ onClick, ...props }: LinkProps) {
  return <Link {...props} onClick={event => {
    onClick?.(event)
    if (!event.defaultPrevented && event.button === 0 && !props.target
      && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      scrollToRouteStart()
    }
  }} />
}

export function HomeBrand({ onClick }: { onClick?: () => void }) {
  const { t } = useI18n()
  return (
    <a className="home-brand" href="#home" onClick={onClick} aria-label={t("AgriDemand home")}>
      <span className="home-brand-icon"><Sprout size={24} aria-hidden="true" /></span>
      <span>{t("AgriDemand")}</span>
    </a>
  )
}

export function HomeNavigation() {
  const { t } = useI18n()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  const close = () => setMenuOpen(false)
  const links = (
    <>
      <a className="home-nav-current" href="#home" onClick={close}>{t("Home")}</a>
      <a href="#features" onClick={close}>{t("Features")}</a>
      <a href="#how-it-works" onClick={close}>{t("How It Works")}</a>
      <a href="#about" onClick={close}>{t("About Us")}</a>
      <HomeLink to="/contact" onClick={close}>{t("Contact Us")}</HomeLink>
    </>
  )

  const actions = user ? (
    <>
      <HomeLink to={dashboardByRole[user.role]} className="home-button home-button-primary" onClick={close}>{t("Dashboard")}</HomeLink>
      <button type="button" className="home-icon-button" aria-label={t("Sign out")} onClick={() => {
        logout()
        navigate('/login', { replace: true })
        scrollToRouteStart()
      }}><LogOut size={21} aria-hidden="true" /></button>
    </>
  ) : (
    <>
      <HomeLink className="home-login" to="/login" onClick={close}>{t("Login")}</HomeLink>
      <HomeLink className="home-button home-button-primary" to="/register" onClick={close}>{t("Get Started")}</HomeLink>
    </>
  )

  return (
    <header className="home-header" data-scrolled={scrolled}>
      <a className="home-skip" href="#main-content">{t("Skip to main content")}</a>
      <div className="home-container home-nav-inner">
        <HomeBrand onClick={close} />
        <nav aria-label={t("Main navigation")} className="home-nav-desktop">{links}</nav>
        <div className="home-header-actions">
          <LanguagePicker />
          <div className="home-nav-actions home-nav-desktop-actions">{actions}</div>
        </div>
        <button
          ref={toggle}
          className="home-icon-button home-menu-button"
          type="button"
          aria-controls="home-mobile-menu"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? t("Close navigation") : t("Open navigation")}
          onClick={() => setMenuOpen(open => !open)}
        >
          {menuOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
        </button>
      </div>
      {menuOpen && (
        <div className="home-mobile-nav" id="home-mobile-menu">
          <nav className="home-container" aria-label={t("Mobile navigation")}>{links}</nav>
          <div className="home-container home-nav-actions">{actions}</div>
        </div>
      )}
    </header>
  )
}
