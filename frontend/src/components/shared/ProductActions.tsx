import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { MessageSquare, ShoppingCart } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Modal } from '../common/Modal'
import { FormError, FormField, SubmitButton, fieldClass } from '../common/PublicForm'
import { type Product } from '../../services/catalogService'
import { deliveryLabels, paymentLabels, placeOrder, sendEnquiry, type Delivery, type PaymentMethod } from '../../services/transactionService'
import { transactionButton, transactionSecondary } from './TransactionView'

type Action = 'order' | 'enquiry'
const farmDeliveryFee = 150

export function ProductActions({ product }: { product: Product }) {
  const { t } = useI18n()
  const [action, setAction] = useState<Action | null>(null)
  const [sent, setSent] = useState(false)

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={transactionSecondary} onClick={() => setAction('enquiry')}>
          <MessageSquare size={15} className="mr-1.5" aria-hidden="true" />{t("Enquire")}{' '}</button>
        <button type="button" className={transactionButton} disabled={product.availableQuantity < 1} onClick={() => setAction('order')}>
          <ShoppingCart size={15} className="mr-1.5" aria-hidden="true" />{t("Place Order")}{' '}</button>
      </div>
      {sent && <p role="status" className="text-sm text-emerald-800">{t("Enquiry sent.")}{' '}<Link className="underline" to="/farmer/products?enquiries=open">{t("View submitted enquiries")}</Link></p>}
      {action && <ProductActionForm action={action} product={product} onClose={() => setAction(null)} onSent={() => {
        setAction(null)
        setSent(true)
      }} />}
    </div>
  )
}

function ProductActionForm({ action, product, onClose, onSent }: { action: Action; product: Product; onClose: () => void; onSent: () => void }) {
  const { money, t } = useI18n()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState('1')
  const [delivery, setDelivery] = useState<Delivery>('SHOP_PICKUP')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH_ON_DELIVERY')
  const [message, setMessage] = useState('')
  const [requestKey] = useState(() => crypto.randomUUID())
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const checkout = action === 'order'
  const total = (Math.round(product.price * 100) * Number(quantity)) / 100 + (delivery === 'FARM_DELIVERY' ? farmDeliveryFee : 0)
  const pickupAddress = [product.shopAddress, product.shopCity, product.shopDistrict, product.shopState].join(', ')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setError('')
    if (checkout ? delivery === 'FARM_DELIVERY' && !address.trim() : !message.trim()) {
      setError(checkout ? 'Enter a delivery address.' : 'Enter a message to the shop.')
      return
    }
    setPending(true)
    try {
      if (checkout) {
        const order = await placeOrder({ productId: product.id, quantity: Number(quantity), deliveryType: delivery, deliveryAddress: address, paymentMethod, requestKey })
        navigate('/farmer/orders/' + order.id, { state: { placed: true } })
      } else {
        await sendEnquiry({ productId: product.id, quantity: Number(quantity), message, requestKey })
        onSent()
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to submit. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal title={checkout ? t("Place Order") : t('Send Enquiry to {shop}', { shop: product.shopName })} onClose={onClose} busy={pending}>
      <div className="rounded-xl bg-emerald-50 p-3 text-sm">
        <p className="font-bold">{product.name}</p>
        <p>{product.shopName} · {money(product.price)} / {domainText(product.unit, t)}</p>
      </div>
      <form onSubmit={submit}>
        <fieldset className="space-y-4" disabled={pending}>
          <FormField label={t(checkout ? 'Order Quantity' : 'Required Quantity') + ' (' + domainText(product.unit, t) + ')'} type="number" required min={1}
            max={checkout ? product.availableQuantity : 2147483647} step={1} value={quantity} onChange={event => setQuantity(event.target.value)} />
          {checkout ? (
            <>
              <label className="block space-y-1"><span className="block text-xs font-semibold">{t("Delivery Method")}</span>
                <select className={fieldClass} value={delivery} onChange={event => setDelivery(event.target.value as Delivery)}>
                  <option value="SHOP_PICKUP">{t(deliveryLabels.SHOP_PICKUP)}</option>
                  <option value="FARM_DELIVERY">{t(deliveryLabels.FARM_DELIVERY)} (+{money(farmDeliveryFee)})</option>
                </select>
              </label>
              {delivery === 'FARM_DELIVERY'
                ? <FormField label={t("Delivery Address")} required maxLength={600} value={address} onChange={event => setAddress(event.target.value)} />
                : <p className="text-sm"><strong>{t("Pickup Address")}</strong> {pickupAddress}</p>}
              <label className="block space-y-1"><span className="block text-xs font-semibold">{t("Payment Method")}</span>
                <select className={fieldClass} value={paymentMethod} onChange={event => setPaymentMethod(event.target.value as PaymentMethod)}>
                  {Object.entries(paymentLabels).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
                </select>
              </label>
              <p className="flex justify-between rounded-xl bg-emerald-50 p-3 text-sm font-bold"><span>{t("Total Payable Amount")}</span>{money(total)}</p>
              <p className="text-xs text-slate-600">{t("Payment will be arranged with the shop.")}</p>
            </>
          ) : (
            <label className="block space-y-1"><span className="block text-xs font-semibold">{t("Your Message / Specific Questions")}</span>
              <textarea className={fieldClass} rows={3} required maxLength={1000} value={message} onChange={event => setMessage(event.target.value)} />
            </label>
          )}
          <FormError message={error} />
          <SubmitButton pending={pending} label={checkout ? t("Confirm & Place Order") : t("Send Enquiry")} pendingLabel={t("Submitting…")} />
        </fieldset>
      </form>
    </Modal>
  )
}
