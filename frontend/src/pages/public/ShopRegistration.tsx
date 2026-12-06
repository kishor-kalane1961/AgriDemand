import { useSubmission } from '../../hooks/useSubmission'
import { useI18n } from '../../i18n/locale'
import { Clock, Store } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { FormError, FormField, FormGroup, PublicForm, SubmitButton } from '../../components/common/PublicForm'
import { registerShop } from '../../services/authService'

export function ShopRegistration() {
  const { t, language } = useI18n()
  const { pending, run } = useSubmission()
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState<{ shopName: string; message: string } | null>(null)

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

    const shopName = read('shopName')
    await run(async () => {
      setError('')
      try {
        const message = await registerShop({
          fullName: read('fullName'), shopName, email: read('email'), mobileNumber: read('mobileNumber'), password, confirmPassword, language,
          shopAddress: read('shopAddress'), city: read('city'), district: read('district'), state: read('state'),
          dealerLicenseNumber: read('dealerLicenseNumber'), gstin: read('gstin').toUpperCase() || undefined,
        })
        setSubmitted({ shopName, message })
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to register the shop. Please try again.')
      }
    })
  }

  return (
    <PublicForm shop title={t("Shop Owner Registration")} description={t("Register your agricultural retail shop for verification.")} icon={<Store size={24} />} backTo="/register" backLabel={t("Back to registration")}>
      {submitted ? (
        <div role="status" className="space-y-4 text-center">
          <Clock size={34} className="mx-auto text-amber-700" aria-hidden="true" />
          <h2 className="text-xl font-bold">{t("Application Submitted")}</h2>
          <Badge variant="warning">{t("Pending verification")}</Badge>
          <p className="text-sm text-slate-600"><strong>{submitted.shopName}</strong> · {t(submitted.message)}</p>
          <Link to="/login?role=SHOP_OWNER" className="inline-flex rounded-xl bg-amber-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-900">{t("Continue to sign in")}</Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} aria-busy={pending} className="space-y-6">
            <FormError message={error} />
            <FormGroup title={t("Owner and enterprise information")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label={t("Owner name")} name="fullName" autoComplete="name" maxLength={100} required />
                <FormField label={t("Shop name")} name="shopName" autoComplete="organization" maxLength={150} required />
                <FormField label={t("Business email")} name="email" type="email" autoComplete="email" maxLength={150} required />
                <FormField label={t("Mobile number")} name="mobileNumber" type="tel" autoComplete="tel" pattern="\+?(?:[ ]*[0-9]){10,15}" maxLength={20} required />
                <FormField label={t("Password")} name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
                <FormField label={t("Confirm password")} name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
              </div>
            </FormGroup>
            <FormGroup title={t("Shop address")}>
              <FormField label={t("Shop address")} name="shopAddress" autoComplete="street-address" maxLength={255} required />
              <div className="grid gap-4 sm:grid-cols-3">
                <FormField label={t("City or taluka")} name="city" maxLength={100} required />
                <FormField label={t("District")} name="district" maxLength={100} required />
                <FormField label={t("State")} name="state" maxLength={100} required />
              </div>
            </FormGroup>
            <FormGroup title={t("Licenses and verification")}>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label={t("Dealer license number")} name="dealerLicenseNumber" maxLength={100} required />
                <FormField label={t("GSTIN (optional)")} name="gstin" pattern="[0-9A-Za-z]{15}" maxLength={15} />
              </div>
            </FormGroup>
            <SubmitButton shop pending={pending} label={t("Submit Registration")} pendingLabel={t("Submitting registration…")} />
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">{t("Already registered?")}{' '}<Link to="/login?role=SHOP_OWNER" className="font-bold text-amber-800 hover:underline">{t("Sign in")}</Link></p>
        </>
      )}
    </PublicForm>
  )
}
