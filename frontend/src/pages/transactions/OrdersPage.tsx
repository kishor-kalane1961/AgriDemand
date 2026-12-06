import { useI18n } from '../../i18n/locale'
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { FormField } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { OrderBadge, transactionCard, transactionSecondary } from '../../components/shared/TransactionView'
import { useResource } from '../../hooks/useResource'
import { getOrders, getSales, orderStatusLabels, paymentStatusLabels, type Order, type OrderScope, type OrderStatus } from '../../services/transactionService'

const titles: Record<OrderScope, string> = {
  farmer: 'My Orders & Dispatches', shop: 'Shop Order Management', admin: 'Platform Order Transactions',
}
const scopesWithStatus = Object.entries(orderStatusLabels) as [OrderStatus, string][]

export function OrdersPage({ scope }: { scope: OrderScope }) {
  const { t } = useI18n()
  const load = useCallback((signal: AbortSignal) => getOrders(scope, signal), [scope])
  const resource = useResource(load)
  const [status, setStatus] = useState<OrderStatus | ''>('')
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const orders = resource.data?.filter(order => (!status || order.status === status) &&
    (!query || [order.orderNumber, order.farmerName, order.shopName].some(value => value.toLowerCase().includes(query))))

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t(titles[scope])}</h1>
      {resource.data === null ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading orders…")} /> : <>
        <div className={transactionCard + ' space-y-3'}>
          {scope === 'admin' && <FormField label={t("Search orders")} placeholder={t("Order ID, farmer or dealer")} type="search" value={search} onChange={event => setSearch(event.target.value)} />}
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("Filter orders by status")}>
            {([['', 'All'], ...scopesWithStatus] as const).map(([key, label]) => (
              <button key={key} type="button" aria-pressed={status === key} onClick={() => setStatus(key)}
                className={transactionSecondary + (status === key ? ' border-emerald-200 !bg-emerald-50 !text-emerald-800' : '')}>{t(label)}</button>
            ))}
          </div>
        </div>
        <OrderTable orders={orders ?? []} scope={scope} />
      </>}
    </div>
  )
}

export function SalesPage() {
  const { t, money } = useI18n()
  const sales = useResource(getSales)
  const data = sales.data
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t("Retail Sales & Revenue Audit")}</h1>
      {data === null ? <ResourceStatus error={sales.error} retry={sales.reload} loading={t("Loading sales…")} /> : <>
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("Completed order totals")}>
          {Object.entries({ "Today's Sales": data.today, 'Weekly Sales': data.week, 'Monthly Sales': data.month, 'Financial Year to Date': data.financialYear }).map(([label, value]) => (
            <article key={label} className={transactionCard}>
              <h2 className="text-sm font-semibold text-slate-600">{t(label)}</h2>
              <p className="mt-2 text-xl font-bold text-emerald-800">{money(value)}</p>
            </article>
          ))}
        </section>
        <p className="text-sm text-slate-600">{t("Totals use completed orders. Payment status is shown separately.")}</p>
        <h2 className="font-bold">{t("Completed Transactions")}</h2>
        <OrderTable orders={data.orders} scope="shop" />
      </>}
    </div>
  )
}

export function InvoicesPage() {
  const { t } = useI18n()
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t("GST Agricultural Invoices")}</h1>
      <section className={transactionCard + ' space-y-3'}>
        <p className="text-sm text-slate-700">{t("GST invoices require verified product tax details. Printable order summaries are available in Shop Order Management.")}</p>
        <Link className={transactionSecondary} to="/shop/orders">{t("View Shop Orders")}</Link>
      </section>
    </div>
  )
}

function OrderTable({ orders, scope }: { orders: Order[]; scope: OrderScope }) {
  const { date, money, t, number } = useI18n()
  if (orders.length === 0) return <p className={transactionCard}>{t("No orders found.")}</p>
  return (
    <div className={transactionCard + ' overflow-x-auto'}>
      <table className="w-full min-w-[38rem] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-700">
          <tr>
            <th scope="col" className="p-3">{t("Order")}</th>
            {scope !== 'farmer' && <th scope="col" className="p-3">{t("Farmer")}</th>}
            {scope !== 'shop' && <th scope="col" className="p-3">{t("Agri Shop")}</th>}
            <th scope="col" className="p-3">{t("Items")}</th><th scope="col" className="p-3">{t("Total")}</th>
            <th scope="col" className="p-3">{t("Status")}</th><th scope="col" className="p-3">{t("Payment")}</th>
            {scope !== 'admin' && <th scope="col" className="p-3">{t("Action")}</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map(order => <tr key={order.id}>
            <td className="p-3"><span className="whitespace-nowrap font-mono font-bold">{order.orderNumber}</span><span className="block text-xs text-slate-500">{date(order.orderDate)}</span></td>
            {scope !== 'farmer' && <td className="p-3">{order.farmerName}</td>}
            {scope !== 'shop' && <td className="p-3">{order.shopName}</td>}
            <td className="p-3">{order.items.map(item => item.productName + ' × ' + number(item.quantity)).join(', ')}</td>
            <td className="p-3 font-semibold">{money(order.totalAmount)}</td>
            <td className="p-3"><OrderBadge status={order.status} /></td>
            <td className="p-3"><Badge variant={order.paymentStatus === 'PAID' ? 'success' : 'warning'}>{t(paymentStatusLabels[order.paymentStatus])}</Badge></td>
            {scope !== 'admin' && <td className="p-3"><Link className="whitespace-nowrap font-semibold text-emerald-800 underline" to={'/' + scope + '/orders/' + order.id}>{scope === 'farmer' ? t("Track Order") : t("View Details")}</Link></td>}
          </tr>)}
        </tbody>
      </table>
    </div>
  )
}
