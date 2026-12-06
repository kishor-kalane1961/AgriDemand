import { useI18n } from '../i18n/locale'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { dashboardByRole, type Role } from '../types/auth'

export function ProtectedRoute({ role }: { role: Role }) {
  const { t } = useI18n()
  const location = useLocation()
  const { status, user, retry, logout } = useAuth()

  if (status === 'checking') {
    return <p className="p-8 text-center text-slate-600" role="status">{t("Checking your session…")}</p>
  }

  if (status === 'unavailable') {
    return (
      <main className="mx-auto mt-12 max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold">{t("Unable to verify your session")}</h1>
        <p>{t("Check your connection and try again.")}</p>
        <button className="rounded-lg bg-emerald-700 px-4 py-2 text-white" onClick={retry}>{t("Retry")}</button>
        <button className="ml-2 rounded-lg border px-4 py-2" onClick={logout}>{t("Return to sign in")}</button>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash, role }} />
  }

  if (user.role !== role) return <Navigate to={dashboardByRole[user.role]} replace />
  return <Outlet />
}
