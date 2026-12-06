import { useSubmission } from '../../hooks/useSubmission'
import { useI18n } from '../../i18n/locale'
import { Eye, EyeOff, ShieldCheck, Sprout, Store } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { FormError, FormField, PublicForm, SubmitButton, fieldClass } from '../../components/common/PublicForm'
import { useAuth } from '../../context/AuthContext'
import { dashboardByRole, isRole, type Role } from '../../types/auth'

const roles = [
  { role: 'FARMER', label: 'Farmer', icon: Sprout },
  { role: 'SHOP_OWNER', label: 'Shop Owner', icon: Store },
  { role: 'ADMIN', label: 'Admin', icon: ShieldCheck },
] as const

export function LoginPage() {
  const { t } = useI18n()
  const { user, signIn } = useAuth()
  const location = useLocation()
  const [query] = useSearchParams()
  const state: { from?: string; role?: Role; registrationMessage?: string; passwordMessage?: string } | null = location.state
  const notice = state?.passwordMessage ?? state?.registrationMessage
  const roleHint = state?.role ?? query.get('role')
  const [selectedRole, setSelectedRole] = useState<Role>(isRole(roleHint) ? roleHint : 'FARMER')
  const [showPassword, setShowPassword] = useState(false)
  const { pending, run } = useSubmission()
  const [error, setError] = useState('')

  if (user) {
    const dashboard = dashboardByRole[user.role]
    const portalPrefix = dashboard.slice(0, dashboard.lastIndexOf('/') + 1)
    const from = state?.from
    return <Navigate to={typeof from === 'string' && from.startsWith(portalPrefix) ? from : dashboard} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    await run(async () => {
      setError('')
      try {
        await signIn(String(form.get('email')), String(form.get('password')), form.has('rememberMe'))
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to sign in. Please try again.')
      }
    })
  }

  return (
    <PublicForm title={t("Sign in to AgriDemand")} description={t("Access your farmer, retailer, or administrator portal.")} icon={<Sprout size={24} />}>
      <div className="mx-auto max-w-md space-y-5">
        <div className="grid grid-cols-3 gap-2" role="group" aria-label={t("Portal")}>
          {roles.map(({ role, label, icon: Icon }) => (
            <button
              key={role}
              type="button"
              aria-pressed={role === selectedRole}
              onClick={() => setSelectedRole(role)}
              className={`flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border px-1.5 py-3 text-center font-semibold sm:px-3
                ${role === selectedRole ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
            >
              <Icon size={19} aria-hidden="true" />
              {t(label)}
            </button>
          ))}
        </div>
        {notice && (
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(notice)}</p>
        )}
        <form onSubmit={handleSubmit} aria-busy={pending} className="space-y-4">
          <FormError message={error} />
          <FormField label={t("Email address")} name="email" type="email" autoComplete="username" maxLength={150} required />
          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">{t("Password")}</label>
            <div className="relative">
              <input id="login-password" name="password" className={`${fieldClass} pr-12`} type={showPassword ? 'text' : 'password'} autoComplete="current-password" required />
              <button
                type="button"
                aria-label={showPassword ? t("Hide password") : t("Show password")}
                onClick={() => setShowPassword((value) => !value)}
                className="absolute inset-y-0 right-2 px-2 text-slate-500"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-[15px]">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="rememberMe" defaultChecked className="accent-emerald-700" />{t("Remember me")}{' '}</label>
            <Link to="/forgot-password" className="font-semibold text-emerald-700 hover:underline">{t("Forgot password?")}</Link>
          </div>
          <SubmitButton pending={pending} label={t("Sign In")} pendingLabel={t("Signing in…")} />
        </form>
        <p className="text-center text-sm text-slate-600">{t("New to AgriDemand?")}{' '}<Link to="/register" className="font-bold text-emerald-700 hover:underline">{t("Create an account")}</Link></p>
      </div>
    </PublicForm>
  )
}
