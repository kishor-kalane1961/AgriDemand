import { useI18n } from '../../i18n/locale'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export const fieldClass = 'ui-field w-full px-3.5 py-2.5'

export function PublicForm({
  title, description, icon, backTo, backLabel, children, shop = false,
}: {
  title: string
  description: string
  icon: ReactNode
  backTo?: string
  backLabel?: string
  children: ReactNode
  shop?: boolean
}) {
  const { t } = useI18n()
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50 px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl">
        {backTo && (
          <Link to={backTo} className="mb-6 inline-flex items-center gap-2 text-[15px] font-semibold text-slate-600 hover:text-emerald-800">
            <ArrowLeft size={16} aria-hidden="true" /> {t(backLabel)}
          </Link>
        )}
        <section className="ui-card ui-card-flush overflow-hidden">
          <header className={`flex items-start gap-3 border-b border-emerald-100 px-5 py-6 sm:px-8 ${shop ? "bg-emerald-50" : "bg-[#edf7ef]"}`}>
            <span className="ui-stat-icon" aria-hidden="true">{icon}</span>
            <div>
              <h1 className="text-2xl font-extrabold">{t(title)}</h1>
              <p className="ui-description">{t(description)}</p>
            </div>
          </header>
          <div className="p-5 sm:p-8">{children}</div>
        </section>
      </div>
    </main>
  )
}

export function FormField({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { t } = useI18n()
  return (
    <label className="block space-y-1.5">
      <span className="ui-field-label block">{t(label)}</span>
      <input {...props} className={fieldClass} />
    </label>
  )
}

export function FormGroup({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <fieldset className="min-w-0 space-y-4 border-t border-slate-100 pt-4 disabled:opacity-70">
      <legend className="ui-field-label pr-3">{t(title)}</legend>
      {children}
    </fieldset>
  )
}

export function FormError({ message }: { message: string }) {
  const { t } = useI18n()
  if (!message) return null
  return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{t(message)}</p>
}

export function SubmitButton({ pending, label, pendingLabel, shop = false }: {
  pending: boolean
  label: string
  pendingLabel: string
  shop?: boolean
}) {
  const { t } = useI18n()
  return (
    <button
      type="submit"
      disabled={pending}
      className={`ui-button ui-button-primary w-full ${shop ? 'ui-button-shop' : ''}`}
    >
      {t(pending ? pendingLabel : label)}
      {!pending && <ArrowRight size={16} aria-hidden="true" />}
    </button>
  )
}
