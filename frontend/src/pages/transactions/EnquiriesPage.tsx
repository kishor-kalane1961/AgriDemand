import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { useCallback, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { FormError, SubmitButton, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { transactionButton, transactionCard, transactionSecondary } from '../../components/shared/TransactionView'
import { useResource } from '../../hooks/useResource'
import { convertEnquiry, getEnquiries, replyToEnquiry, type Enquiry, type Order } from '../../services/transactionService'

const labels = { PENDING: 'Pending', RESPONDED: 'Responded', CONVERTED_TO_ORDER: 'Converted to Order' }
const variants = { PENDING: 'warning', RESPONDED: 'info', CONVERTED_TO_ORDER: 'success' } as const

export function EnquiriesPage() {
  const { t } = useI18n()
  return <div className="space-y-5"><h1 className="text-2xl font-bold">{t("Farmer Inquiries & Direct Leads")}</h1><EnquiriesList scope="shop" /></div>
}

export function SubmittedEnquiries({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  return <Modal title={t("My Submitted Enquiries")} onClose={onClose}><EnquiriesList scope="farmer" /></Modal>
}

function EnquiriesList({ scope }: { scope: 'farmer' | 'shop' }) {
  const { t, number, date } = useI18n()
  const load = useCallback((signal: AbortSignal) => getEnquiries(scope, signal), [scope])
  const resource = useResource(load)
  const [active, setActive] = useState<{ enquiry: Enquiry; action: 'view' | 'reply' | 'convert' } | null>(null)
  const [notice, setNotice] = useState('')
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null)
  const shop = scope === 'shop'

  return (
    <div className="space-y-3">
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(notice)}{createdOrder && <> <Link className="underline" to={'/shop/orders/' + createdOrder.id}>{createdOrder.orderNumber}</Link></>}</p>}
      {resource.data === null ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading enquiries…")} />
        : resource.data.length === 0 ? <p className={transactionCard}>{shop ? t("No enquiries received yet.") : t("No enquiries submitted yet.")}</p>
        : shop ? (
          <div className={transactionCard + ' overflow-x-auto'}>
            <table className="w-full min-w-[54rem] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-700">
                <tr>{['Enquiry ID', 'Farmer', 'Product', 'Quantity', 'Date', 'Inquiry Message', 'Status', 'Actions'].map(label =>
                  <th scope="col" className="p-3" key={label}>{t(label)}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resource.data.map(enquiry => (
                  <tr key={enquiry.id}>
                    <td className="p-3 font-mono font-semibold">{enquiry.id}</td>
                    <td className="p-3"><span className="font-bold">{enquiry.farmerName}</span>
                      {enquiry.farmerPhone && <span className="block text-xs text-slate-600">{enquiry.farmerPhone}</span>}
                    </td>
                    <td className="p-3">{enquiry.productName}</td>
                    <td className="p-3">{number(enquiry.quantity)} {domainText(enquiry.unit, t)}</td>
                    <td className="p-3">{date(enquiry.date)}</td>
                    <td className="p-3"><p className="max-w-44 truncate">{enquiry.message}</p></td>
                    <td className="p-3"><Badge variant={variants[enquiry.status]}>{t(labels[enquiry.status])}</Badge></td>
                    <td className="p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className={transactionSecondary} onClick={() => setActive({ enquiry, action: 'view' })}>{t("View Details")}</button>
                        {enquiry.status !== 'CONVERTED_TO_ORDER' && <>
                          <button type="button" className={transactionSecondary} onClick={() => setActive({ enquiry, action: 'reply' })}>{t("Respond")}</button>
                          <button type="button" className={transactionButton} disabled={!enquiry.productId} onClick={() => setActive({ enquiry, action: 'convert' })}>{t("Convert to Order")}</button>
                        </>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : resource.data.map(enquiry => (
          <article className={transactionCard + ' space-y-3'} key={enquiry.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0"><h2 className="break-words font-bold">{enquiry.productName}</h2>
                <p className="text-sm text-slate-600">{enquiry.shopName} · {number(enquiry.quantity)} {domainText(enquiry.unit, t)} · {date(enquiry.date)}</p>
              </div>
              <Badge variant={variants[enquiry.status]}>{t(labels[enquiry.status])}</Badge>
            </div>
            <EnquiryMessages enquiry={enquiry} />
          </article>
        ))}
      {active && <ShopEnquiryAction {...active} onClose={() => setActive(null)} onDone={order => {
        setActive(null)
        setCreatedOrder(order ?? null)
        setNotice(order ? 'Enquiry converted to order.' : 'Response sent.')
        resource.reload()
      }} />}
    </div>
  )
}

function EnquiryMessages({ enquiry }: { enquiry: Enquiry }) {
  const { date, t } = useI18n()
  return (
    <div className="space-y-2 text-sm">
      <p className="whitespace-pre-wrap break-words">{enquiry.message}</p>
      {enquiry.responseMessage && <div className="rounded-xl bg-emerald-50 p-3">
        <p className="font-bold">{t("Shop response")}</p>
        <p className="whitespace-pre-wrap break-words">{enquiry.responseMessage}</p>
        {enquiry.responseDate && <p className="mt-1 text-xs text-slate-600">{date(enquiry.responseDate)}</p>}
      </div>}
    </div>
  )
}

function ShopEnquiryAction({ enquiry, action, onClose, onDone }: {
  enquiry: Enquiry; action: 'view' | 'reply' | 'convert'; onClose: () => void; onDone: (order?: Order) => void
}) {
  const { number, t } = useI18n()
  const [message, setMessage] = useState(enquiry.responseMessage ?? '')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const title = { view: 'Enquiry Details', reply: 'Respond to Enquiry', convert: 'Convert to Order' }[action]

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError('')
    if (action === 'reply' && !message.trim()) {
      setError('Enter a response.')
      return
    }
    setPending(true)
    try {
      if (action === 'convert') onDone(await convertEnquiry(enquiry.id))
      else {
        await replyToEnquiry(enquiry.id, message)
        onDone()
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to update the enquiry.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal title={t(title)} onClose={onClose} busy={pending}>
      <p className="text-sm"><strong>{enquiry.productName}</strong> · {number(enquiry.quantity)} {domainText(enquiry.unit, t)}</p>
      <p className="text-sm">{enquiry.farmerName}{enquiry.farmerPhone && ' · ' + enquiry.farmerPhone}</p>
      <EnquiryMessages enquiry={enquiry} />
      {action !== 'view' && <form onSubmit={submit} className="space-y-3">
        {action === 'reply' ? <label className="block space-y-1"><span className="block text-xs font-semibold">{t("Response Message")}</span>
          <textarea className={fieldClass} value={message} onChange={event => setMessage(event.target.value)} required rows={3} maxLength={1000} disabled={pending} />
        </label> : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t("This creates a pickup order at the current product price with cash due at pickup. The requested quantity will be deducted from available stock.")}</p>}
        <FormError message={error} />
        <SubmitButton pending={pending} label={action === 'reply' ? t("Send Response") : t("Confirm Conversion")} pendingLabel={t("Saving…")} shop />
      </form>}
    </Modal>
  )
}
