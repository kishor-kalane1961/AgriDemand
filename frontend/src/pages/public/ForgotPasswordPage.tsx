import { useI18n } from '../../i18n/locale'
import { LockKeyhole } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FormError, FormField, PublicForm, SubmitButton } from '../../components/common/PublicForm'
import { NewPasswordFields } from '../../components/common/PasswordFields'
import { useAuth } from '../../context/AuthContext'
import { useSubmission } from '../../hooks/useSubmission'
import { requestPasswordCode, resetPassword, validateNewPassword, verifyPasswordCode } from '../../services/authService'

type Step = { type: 'email' } | { type: 'otp'; resendAt: number } | { type: 'password'; resetToken: string }
const cooldown = 60

export function ForgotPasswordPage() {
  const { t, language, number } = useI18n()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { pending, run } = useSubmission()
  const [step, setStep] = useState<Step>({ type: 'email' })
  const [email, setEmail] = useState('')
  const [remaining, setRemaining] = useState(0)
  const [error, setError] = useState('')
  const resendAt = step.type === 'otp' ? step.resendAt : null

  useEffect(() => {
    if (resendAt === null) return
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))
      setRemaining(seconds)
      if (!seconds) window.clearInterval(timer)
    }, 250)
    return () => window.clearInterval(timer)
  }, [resendAt])

  async function sendCode(address: string, resend: boolean) {
    await requestPasswordCode(address, language, resend)
    setEmail(address)
    setRemaining(cooldown)
    setStep({ type: 'otp', resendAt: Date.now() + cooldown * 1000 })
  }

  function restart() {
    setError('')
    setStep({ type: 'email' })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    await run(async () => {
      setError('')
      try {
        if (step.type === 'email') {
          await sendCode(String(fields.get('email')).trim(), false)
        } else if (step.type === 'otp') {
          const verified = await verifyPasswordCode(email, String(fields.get('otp')))
          setStep({ type: 'password', resetToken: verified.resetToken })
        } else {
          const password = String(fields.get('password'))
          const confirmPassword = String(fields.get('confirmPassword'))
          validateNewPassword(password, confirmPassword)
          await resetPassword({ email, resetToken: step.resetToken, password, confirmPassword, language })
          logout()
          navigate('/login', { replace: true, state: { passwordMessage: 'Password reset. Sign in with your new password.' } })
        }
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to complete password recovery.')
      }
    })
  }

  function resend() {
    if (remaining || pending) return
    void run(async () => {
      setError('')
      try {
        await sendCode(email, true)
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to send the verification code.')
      }
    })
  }

  const submitLabel = step.type === 'email' ? 'Send verification code' : step.type === 'otp' ? 'Verify code' : 'Reset password'
  return (
    <PublicForm title={t("Password Recovery")} description={t("Get help accessing your AgriDemand account.")} icon={<LockKeyhole size={24} />} backTo="/login" backLabel={t("Back to sign in")}>
      <form onSubmit={submit} key={step.type === 'otp' ? step.resendAt : step.type} aria-busy={pending} className="space-y-4">
        <FormError message={error} />
        {step.type === 'email' && <FormField label="Registered email address" name="email" type="email"
          autoComplete="email" maxLength={150} defaultValue={email} required />}
        {step.type === 'otp' && <>
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            {t('If the address is eligible, check your inbox and spam folder for a verification code.')}
          </p>
          <FormField label="Six-digit verification code" name="otp" inputMode="numeric" autoComplete="one-time-code"
            pattern="[0-9]{6}" maxLength={6} required />
        </>}
        {step.type === 'password' && <NewPasswordFields />}
        <SubmitButton pending={pending} label={submitLabel} pendingLabel="Please wait…" />
      </form>
      <div className="mt-4 flex flex-wrap gap-3">
        {step.type === 'otp' && <button type="button" className="ui-button ui-button-secondary" disabled={pending || remaining > 0}
          onClick={resend}>{remaining ? t('Resend in {seconds}s', { seconds: number(remaining) }) : t('Resend code')}</button>}
        {step.type !== 'email' && <button type="button" className="ui-button ui-button-secondary" disabled={pending}
          onClick={restart}>{t('Start over')}</button>}
        <Link to="/contact" className="ui-button ui-button-secondary">{t('Contact support')}</Link>
      </div>
    </PublicForm>
  )
}
