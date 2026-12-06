import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { ArrowLeft, Check, Printer } from 'lucide-react'
import { useCallback, useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Modal } from '../../components/common/Modal'
import { FormError, SubmitButton, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { OrderBadge, transactionButton, transactionCard, transactionSecondary } from '../../components/shared/TransactionView'
import { useResource } from '../../hooks/useResource'
import { deliveryLabels, getOrder, orderStatusLabels, paymentLabels, paymentStatusLabels, updateOrderStatus, type Order, type OrderStatus } from '../../services/transactionService'
import './order-print.css'

const stages: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PROCESSING', 'READY', 'COMPLETED']

export function OrderDetailsPage({ scope }: { scope: 'farmer' | 'shop' }) {
  const { id = '' } = useParams()
  return <OrderDetails key={scope + '/' + id} scope={scope} id={id} />
}

function OrderDetails({ scope, id }: { scope: 'farmer' | 'shop'; id: string }) {
  const { t, date, number, money } = useI18n()
  const location = useLocation()
  const load = useCallback((signal: AbortSignal) => getOrder(scope, id, signal), [scope, id])
  const resource = useResource(load)
  const order = resource.data
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const shop = scope === 'shop'
  const editable = shop && order && order.status !== 'COMPLETED' && order.status !== 'CANCELLED'

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to={'/' + scope + '/orders'} className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={16} /> {shop ? t("Back to Shop Orders") : t("Back to My Orders")}</Link>
      {location.state?.placed && order && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t("Order placed.")}</p>}
      {saved && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t("Order status updated.")}</p>}
      {order === null ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading order…")} /> : <>
        <section className={transactionCard + ' space-y-4'}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-bold">{t("Order Tracking")}</h1>
            <div className="flex flex-wrap items-center gap-2">
              <OrderBadge status={order.status} />
              {editable && <button type="button" className={transactionButton} onClick={() => setEditing(true)}>{t("Update Status")}</button>}
            </div>
          </div>
          <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {(order.status === 'CANCELLED' ? order.trackingSteps.map(step => step.status) : stages).map(status => {
              const step = order.trackingSteps.find(event => event.status === status)
              return <li key={status} aria-current={status === order.status ? 'step' : undefined}
                className={'rounded-xl border p-3 text-sm ' + (status === 'CANCELLED' ? 'border-rose-200 bg-rose-50 text-rose-800' : step ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-500')}>
                <span className="flex items-center gap-1 font-bold">{step && status !== 'CANCELLED' && <Check size={14} aria-hidden="true" />}{t(orderStatusLabels[status])}</span>
                {step && <span className="mt-1 block text-xs">{date(step.recordedAt)}</span>}
              </li>
            })}
          </ol>
        </section>
        <article className={transactionCard + ' print-order-summary space-y-4'}>
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div><h2 className="text-lg font-bold">{t("Order Summary")}</h2><p className="font-mono text-sm">{order.orderNumber}</p></div>
            <button type="button" className={transactionSecondary + ' print:hidden'} onClick={() => window.print()}><Printer size={16} className="mr-1.5" />{t("Print Order Summary")}</button>
          </header>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="font-bold">{t("Farmer")}</dt><dd>{order.farmerName}{order.farmerPhone && ' · ' + order.farmerPhone}</dd></div>
            <div><dt className="font-bold">{t("Agri Shop")}</dt><dd>{order.shopName}</dd></div>
            <div><dt className="font-bold">{t("Delivery")}</dt><dd className="break-words">{t(deliveryLabels[order.deliveryType])} · {order.deliveryAddress}</dd></div>
            <div><dt className="font-bold">{t("Payment")}</dt><dd>{t(paymentLabels[order.paymentMethod])} · {t(paymentStatusLabels[order.paymentStatus])}</dd></div>
          </dl>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {order.items.map(item => <li key={item.productId} className="flex flex-wrap justify-between gap-3 p-3 text-sm">
              <div><p className="font-bold">{item.productName}</p><p>{number(item.quantity)} {domainText(item.unit, t)} × {money(item.unitPrice)}</p></div>
              <strong>{money(item.total)}</strong>
            </li>)}
          </ul>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt>{t("Subtotal")}</dt><dd>{money(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>{t("Delivery Fee")}</dt><dd>{money(order.deliveryFee)}</dd></div>
            <div className="flex justify-between rounded-lg bg-emerald-50 p-2 font-bold"><dt>{t("Total")}</dt><dd>{money(order.totalAmount)}</dd></div>
          </dl>
          <p className="text-xs text-slate-600">{t("GST invoice unavailable.")}</p>
        </article>
      </>}
      {editing && order && <StatusForm order={order} onClose={() => setEditing(false)} onSaved={updated => {
        resource.replace(updated)
        setEditing(false)
        setSaved(true)
      }} />}
    </div>
  )
}

function StatusForm({ order, onClose, onSaved }: { order: Order; onClose: () => void; onSaved: (order: Order) => void }) {
  const { t } = useI18n()
  const next = stages[stages.indexOf(order.status) + 1]
  const [status, setStatus] = useState<OrderStatus>(next)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError('')
    setPending(true)
    try {
      onSaved(await updateOrderStatus(order.id, status))
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to update the order status.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal title={t('Update {order}', { order: order.orderNumber })} onClose={onClose} busy={pending}>
      <form className="space-y-3" onSubmit={submit}>
        <label className="block space-y-1"><span className="block text-xs font-semibold">{t("Select New Status")}</span>
          <select className={fieldClass} value={status} disabled={pending} onChange={event => setStatus(event.target.value as OrderStatus)}>
            <option value={next}>{t(orderStatusLabels[next])}</option><option value="CANCELLED">{t("Cancelled")}</option>
          </select>
        </label>
        {status === 'CANCELLED' && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t("Cancelling this order returns its items to available stock.")}</p>}
        <FormError message={error} />
        <SubmitButton label={status === 'CANCELLED' ? t("Confirm Cancellation") : t("Save Status")} pendingLabel={t("Saving…")} pending={pending} shop />
      </form>
    </Modal>
  )
}
