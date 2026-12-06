import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { NewPasswordFields, PasswordField } from '../../components/common/PasswordFields'
import { FormError, SubmitButton } from '../../components/common/PublicForm'
import { dashboardPanel } from '../../components/shared/DashboardView'
import { useAuth } from '../../context/AuthContext'
import { useSubmission } from '../../hooks/useSubmission'
import { useI18n } from '../../i18n/locale'
import { changePassword, validateNewPassword } from '../../services/authService'

export function ChangePasswordPanel() {
  const { t, language } = useI18n()
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const { pending, run } = useSubmission()
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const currentPassword = String(fields.get('currentPassword'))
    const password = String(fields.get('password'))
    const confirmPassword = String(fields.get('confirmPassword'))
    await run(async () => {
      setError('')
      try {
        validateNewPassword(password, confirmPassword)
        await changePassword({ currentPassword, password, confirmPassword, language })
        logout()
        navigate('/login', { replace: true, state: { role: user?.role, passwordMessage: 'Password changed. Sign in again.' } })
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to change your password.')
      }
    })
  }

  return <section className={dashboardPanel}>
    <h2 className="mb-2 font-bold">{t('Change password')}</h2>
    <p className="mb-4 text-sm text-slate-600">{t('Changing your password signs you out on all devices.')}</p>
    <form onSubmit={submit} aria-busy={pending} className="space-y-4 sm:max-w-xl">
      <FormError message={error} />
      <PasswordField label="Current password" name="currentPassword" current />
      <NewPasswordFields />
      <SubmitButton pending={pending} label="Change password" pendingLabel="Saving…" />
    </form>
  </section>
}

export function AdminSettingsPage() {
  const { t } = useI18n()
  return <div className="mx-auto max-w-3xl space-y-5">
    <h1 className="text-2xl font-bold">{t('Admin settings')}</h1>
    <ChangePasswordPanel />
  </div>
}
