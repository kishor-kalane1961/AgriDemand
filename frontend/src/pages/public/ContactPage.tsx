import { useSubmission } from '../../hooks/useSubmission'
import { useI18n } from '../../i18n/locale'
import { Mail, MessageSquare } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { FormError, FormField, PublicForm, SubmitButton, fieldClass } from '../../components/common/PublicForm'
import { apiRequest } from '../../services/api'

export function ContactPage() {
  const { t, language } = useI18n()
  const { pending, run } = useSubmission()
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    await run(async () => {
      setError('')
      try {
        await apiRequest<void>('/api/contact', {
          authenticated: false,
          method: 'POST',
          body: JSON.stringify({ ...Object.fromEntries(fields), language }),
        })
        setSubmitted(true)
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to submit your message. Please try again.')
      }
    })
  }

  return (
    <PublicForm title={t("Contact AgriDemand Support")} description={t("Ask about your account, farm profile, or shop registration.")} icon={<MessageSquare size={24} />}>
      {submitted ? (
        <div className="space-y-3 text-center" role="status">
          <Mail size={30} className="mx-auto text-emerald-700" aria-hidden="true" />
          <h2 className="text-lg font-bold">{t("Message received")}</h2>
          <p className="text-sm text-slate-600">{t("Your message has been saved for support.")}</p>
          <button type="button" onClick={() => setSubmitted(false)} className="text-sm font-bold text-emerald-700 hover:underline">{t("Send another message")}</button>
        </div>
      ) : (
        <form onSubmit={submit} aria-busy={pending} className="space-y-4">
          <FormError message={error} />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label={t("Full name")} name="name" autoComplete="name" maxLength={100} required />
            <FormField label={t("Email address")} type="email" name="email" autoComplete="email" maxLength={150} required />
          </div>
          <label className="block space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">{t("I am a")}</span>
            <select name="role" className={fieldClass}>
              <option value="Farmer">{t("Farmer")}</option>
              <option value="Shop Owner">{t("Agricultural Shop Owner")}</option>
              <option value="FPO / Govt">{t("FPO / Agriculture Officer")}</option>
              <option value="Distributor">{t("Input Manufacturer / Distributor")}</option>
            </select>
          </label>
          <FormField label={t("Subject")} name="subject" maxLength={160} required />
          <label className="block space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700">{t("Message")}</span>
            <textarea name="message" rows={5} maxLength={3000} required className={fieldClass} />
          </label>
          <SubmitButton pending={pending} label={t("Send Message")} pendingLabel={t("Sending message…")} />
        </form>
      )}
    </PublicForm>
  )
}
