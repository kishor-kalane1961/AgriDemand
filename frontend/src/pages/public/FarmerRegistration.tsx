import { useSubmission } from '../../hooks/useSubmission'
import { useI18n } from '../../i18n/locale'
import { Sprout } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FormField, FormGroup, FormError, PublicForm, SubmitButton, fieldClass } from '../../components/common/PublicForm'
import { registerFarmer } from '../../services/authService'

const soilTypes = ['Black Soil (Regur)', 'Alluvial Soil', 'Red & Yellow Soil', 'Laterite', 'Clayey Loam']

export function FarmerRegistration() {
  const { t, language } = useI18n()
  const navigate = useNavigate()
  const { pending, run } = useSubmission()
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const read = (key: string) => String(data.get(key) ?? '').trim()
    const password = String(data.get('password') ?? '')
    const confirmPassword = String(data.get('confirmPassword') ?? '')
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    await run(async () => {
      setError('')
      try {
        const message = await registerFarmer({
          fullName: read('fullName'), email: read('email'), mobileNumber: read('mobileNumber'), password, confirmPassword, language,
          residentialAddress: read('residentialAddress'), village: read('village'), district: read('district'), state: read('state'),
          landholdingAcres: Number(read('landholdingAcres')), soilClassification: read('soilClassification') || undefined,
        })
        navigate('/login?role=FARMER', { replace: true, state: { registrationMessage: message } })
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to register. Please try again.')
      }
    })
  }

  return (
    <PublicForm title={t("Farmer Registration")} description={t("Create your account to manage your farm profile and crops.")} icon={<Sprout size={24} />} backTo="/register" backLabel={t("Back to registration")}>
      <form onSubmit={handleSubmit} aria-busy={pending} className="space-y-6">
        <FormError message={error} />
        <FormGroup title={t("Personal information")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("Full name")} name="fullName" autoComplete="name" maxLength={100} required />
            <FormField label={t("Mobile number")} name="mobileNumber" type="tel" autoComplete="tel" pattern="\+?(?:[ ]*[0-9]){10,15}" maxLength={20} placeholder="+91 98220 00000" required />
          </div>
          <FormField label={t("Email address")} name="email" type="email" autoComplete="email" maxLength={150} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("Password")} name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
            <FormField label={t("Confirm password")} name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
          </div>
        </FormGroup>
        <FormGroup title={t("Farm location")}>
          <FormField label={t("Residential address")} name="residentialAddress" autoComplete="street-address" maxLength={255} required />
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label={t("Village or city")} name="village" maxLength={100} required />
            <FormField label={t("District")} name="district" maxLength={100} required />
            <FormField label={t("State")} name="state" maxLength={100} required />
          </div>
        </FormGroup>
        <FormGroup title={t("Landholding details")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("Landholding (acres)")} name="landholdingAcres" type="number" min="0.01" step="any" required />
            <label className="block space-y-1.5">
              <span className="block text-xs font-semibold text-slate-700">{t("Soil type (optional)")}</span>
              <select name="soilClassification" className={fieldClass} defaultValue="">
                <option value="">{t("Select soil type")}</option>
                {soilTypes.map((soil) => <option key={soil} value={soil}>{t(soil)}</option>)}
              </select>
            </label>
          </div>
        </FormGroup>
        <SubmitButton pending={pending} label={t("Create Farmer Account")} pendingLabel={t("Creating account…")} />
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">{t("Already registered?")}{' '}<Link to="/login?role=FARMER" className="font-bold text-emerald-700 hover:underline">{t("Sign in")}</Link></p>
    </PublicForm>
  )
}
