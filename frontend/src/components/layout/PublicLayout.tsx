import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n/locale'
import { HomeNavigation } from '../../pages/public/HomeNavigation'
import { Navbar } from '../common/Navbar'

export function PublicLayout() {
  const { t } = useI18n()
  const { pathname } = useLocation()

  if (pathname === '/') {
    return (
      <div className="agri-home" id="home">
        <HomeNavigation />
        <Outlet />
      </div>
    )
  }

  return (
    <div className="ui-shell flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Suspense fallback={<p role="status" className="p-8 text-center text-slate-600">{t('Loading page…')}</p>}>
          <Outlet />
        </Suspense>
      </div>
    </div>
  )
}
