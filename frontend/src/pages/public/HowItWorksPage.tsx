import { useI18n } from '../../i18n/locale'
import { ArrowDown, ArrowRight, Search, Sprout, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'

const steps = [
  {
    icon: Sprout,
    title: 'Register your farm and crops',
    detail: 'Record your crop, growing season, acreage, and planting dates in your farmer account.',
  },
  {
    icon: Store,
    title: 'Register an agricultural shop',
    detail: 'Submit your retail address and dealer license. The shop profile records its verification status.',
  },
  {
    icon: Search,
    title: 'Browse products and track orders',
    detail: 'Farmers can send enquiries or place orders. Shops manage stock, reply to enquiries, and update order status.',
  },
]

export function HowItWorksPage() {
  const { t } = useI18n()
  return (
    <main className="bg-slate-50 pb-14">
      <header className="bg-gradient-to-br from-emerald-950 to-slate-900 px-4 py-12 text-center text-white sm:py-16">
        <h1 className="text-3xl font-extrabold sm:text-5xl">{t("How AgriDemand Works")}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100 sm:text-base">{t("Farm records and shop profiles provide the foundation for better seasonal planning.")}</p>
      </header>
      <div className="mx-auto mt-10 max-w-5xl space-y-8 px-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, detail }) => (
            <section key={title} className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <Icon className="text-emerald-700" size={25} aria-hidden="true" />
              <h2 className="font-bold text-slate-900">{t(title)}</h2>
              <p className="text-sm leading-relaxed text-slate-600">{t(detail)}</p>
            </section>
          ))}
        </div>
        <section className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-emerald-100 bg-emerald-50 p-6 sm:flex-row">
          <div>
            <Badge variant="success">{t("Getting started")}</Badge>
            <h2 className="mt-2 text-xl font-bold text-emerald-950">{t("Choose your portal")}</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">{t("Register")}{' '}<ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/login" className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-bold text-emerald-900"><ArrowDown size={16} aria-hidden="true" className="-rotate-90" />{t("Sign in")}</Link>
          </div>
        </section>
      </div>
    </main>
  )
}
