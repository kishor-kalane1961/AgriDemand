import { useI18n } from '../../i18n/locale'
import { ArrowRight, ShieldCheck, Sprout, Store, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { RecentOrder, StatusCount } from '../../services/dashboardService'
import { countStatus } from '../../services/dashboardService'
import { orderStatusLabels, type OrderStatus } from '../../services/transactionService'
import { OrderBadge } from './TransactionView'

export const dashboardPanel = 'ui-card'
export const dashboardLink = 'inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline'

export function DashboardHero({ title, description, tone, children }: {
  title: string; description: string; tone: 'farmer' | 'shop' | 'admin'; children: ReactNode
}) {
  const { t } = useI18n()
  const Icon = { farmer: Sprout, shop: Store, admin: ShieldCheck }[tone]
  return (
    <header className="ui-hero flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="ui-stat-icon"><Icon size={22} aria-hidden="true" /></span>
        <div className="min-w-0"><h1>{t(title)}</h1><p className="ui-description">{t(description)}</p></div>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </header>
  )
}

export const heroLink = 'ui-button ui-button-primary'

export function SummaryCard({ label, value, detail, to, icon: Icon }: {
  label: string; value: ReactNode; detail?: string; to?: string; icon: LucideIcon
}) {
  const { t, number } = useI18n()
  const content = <>
    <span className="flex items-center justify-between gap-2">
      <span className="ui-stat-label">{t(label)}</span><span className="ui-stat-icon"><Icon size={19} aria-hidden="true" /></span>
    </span>
    <strong className="ui-stat-value block">{typeof value === 'number' ? number(value) : value}</strong>
    {detail && <span className="ui-caption block text-slate-600">{t(detail)}</span>}
  </>
  return to ? <Link className={dashboardPanel + ' ui-stat ui-card-interactive'} to={to}>{content}</Link>
    : <div className={dashboardPanel + ' ui-stat'}>{content}</div>
}

export function PanelHeader({ title, to, action }: { title: string; to?: string; action?: string }) {
  const { t } = useI18n()
  return <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
    <h2 className="ui-panel-title text-slate-900">{t(title)}</h2>
    {to && <Link to={to} className={dashboardLink}>{t(action)}<ArrowRight size={15} aria-hidden="true" /></Link>}
  </header>
}

export function RecentOrders({ rows, scope }: { rows: RecentOrder[]; scope: 'farmer' | 'shop' }) {
  const { t, date, money } = useI18n()
  return (
    <section className={dashboardPanel}>
      <PanelHeader title={t("Recent Orders")} to={'/' + scope + '/orders'} action={t("View Orders")} />
      {rows.length === 0 ? <p className="text-sm text-slate-600">{t("No orders yet.")}</p> : <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-700">
            <tr>{['Order', scope === 'shop' ? 'Farmer' : 'Agri Shop', 'Product', 'Date', 'Amount', 'Status'].map(label =>
              <th key={label} scope="col" className="p-3">{t(label)}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">{rows.map(row => <tr key={row.id}>
            <td className="p-3"><Link className={dashboardLink + ' whitespace-nowrap'} to={'/' + scope + '/orders/' + row.id}>AGRI-ORD-{row.id}</Link></td>
            <td className="p-3">{scope === 'shop' ? row.farmer : row.shop}</td><td className="p-3">{row.product}</td>
            <td className="p-3 whitespace-nowrap">{date(row.date)}</td>
            <td className="p-3 font-semibold">{money(row.amount)}</td>
            <td className="p-3"><OrderBadge status={row.status} /></td>
          </tr>)}</tbody>
        </table>
      </div>}
    </section>
  )
}

export function OrderStatusTotals({ rows }: { rows: StatusCount<OrderStatus>[] }) {
  const { number } = useI18n()
  return <ul className="ui-status-grid">{(Object.keys(orderStatusLabels) as OrderStatus[]).map(status =>
    <li key={status} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
      <OrderBadge status={status} /><strong className="text-sm">{number(countStatus(rows, status))}</strong>
    </li>
  )}</ul>
}
