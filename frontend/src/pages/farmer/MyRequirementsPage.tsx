import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { Plus } from 'lucide-react'
import { useCallback, useState, type FormEvent } from 'react'
import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { FormError, FormField, SubmitButton, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { transactionButton, transactionCard, transactionSecondary } from '../../components/shared/TransactionView'
import { useResource } from '../../hooks/useResource'
import { getCategories, type Category } from '../../services/catalogService'
import { addRequirement, getQuotes, getRequirements, type Requirement } from '../../services/transactionService'

const loadCategories = (signal: AbortSignal) => getCategories('farmer', signal)
const labels = { PENDING: 'Pending', RESPONDED: 'Responded', FULFILLED: 'Fulfilled' }
const variants = { PENDING: 'warning', RESPONDED: 'info', FULFILLED: 'success' } as const

export function MyRequirementsPage() {
  const { t, number, date } = useI18n()
  const requirements = useResource(getRequirements)
  const [creating, setCreating] = useState(false)
  const [selected, setSelected] = useState<Requirement | null>(null)
  const [success, setSuccess] = useState(false)

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("Broadcast Input Requirements")}</h1>
        <button type="button" className={transactionButton} onClick={() => setCreating(true)}><Plus size={16} className="mr-1" />{t("New Requirement")}</button>
      </header>
      {success && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t("Requirement submitted.")}</p>}
      {requirements.data === null ? <ResourceStatus error={requirements.error} retry={requirements.reload} loading={t("Loading requirements…")} />
        : requirements.data.length === 0 ? <p className={transactionCard}>{t("No requirements submitted yet.")}</p> : (
          <div className={transactionCard + ' overflow-x-auto'}>
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-700">
                <tr>{['Req ID', 'Product Demanded', 'Category', 'Quantity', 'Needed By Date', 'Target Crop', 'Status', 'Shop Quotes'].map(label =>
                  <th scope="col" className="p-3" key={label}>{t(label)}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requirements.data.map(requirement => (
                  <tr key={requirement.id}>
                    <td className="p-3 font-mono font-semibold">{requirement.id}</td>
                    <td className="p-3"><span className="font-bold">{requirement.product}</span>
                      {requirement.additionalMessage && <span className="mt-1 block max-w-xs whitespace-pre-wrap break-words text-xs text-slate-600">{requirement.additionalMessage}</span>}
                    </td>
                    <td className="p-3">{domainText(requirement.category, t)}</td>
                    <td className="p-3">{number(requirement.requiredQuantity)} {domainText(requirement.unit, t)}</td>
                    <td className="p-3 whitespace-nowrap">{date(requirement.requiredDate)}</td>
                    <td className="p-3 text-emerald-800">{domainText(requirement.crop, t)}</td>
                    <td className="p-3"><Badge variant={variants[requirement.status]}>{t(labels[requirement.status])}</Badge></td>
                    <td className="p-3"><button type="button" className={transactionSecondary + ' whitespace-nowrap'} onClick={() => setSelected(requirement)}>{t("View Quotes")}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      {creating && <NewRequirement onClose={() => setCreating(false)} onAdded={() => {
        setCreating(false)
        setSuccess(true)
        requirements.reload()
      }} />}
      {selected && <RequirementQuotes requirement={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function NewRequirement({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const { t } = useI18n()
  const categories = useResource(loadCategories)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const value = (name: keyof Omit<Requirement, 'id' | 'status' | 'createdAt'> | 'categoryId') => String(fields.get(name) ?? '').trim()
    const body = {
      product: value('product'), categoryId: Number(value('categoryId')), requiredQuantity: Number(value('requiredQuantity')),
      unit: value('unit'), requiredDate: value('requiredDate'), crop: value('crop'), additionalMessage: value('additionalMessage'),
    }
    setError('')
    if (!body.product || !body.unit || !body.crop) {
      setError('Enter a product description, packaging unit and target crop or purpose.')
      return
    }
    setPending(true)
    try {
      await addRequirement(body)
      onAdded()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to submit the requirement.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal title={t("New Input Requirement")} onClose={onClose} busy={pending}>
      {categories.data === null ? <ResourceStatus error={categories.error} retry={categories.reload} loading={t("Loading categories…")} />
        : categories.data.length === 0 ? <p className="text-sm text-slate-600">{t("A product category is needed before you can submit a requirement.")}</p> : (
          <form onSubmit={submit}>
            <fieldset className="grid gap-4 sm:grid-cols-2" disabled={pending}>
              <FormField label={t("Product Description")} name="product" required maxLength={150} />
              <label className="block space-y-1.5"><span className="block text-xs font-semibold">{t("Category")}</span>
                <select className={fieldClass} name="categoryId" defaultValue="" required>
                  <option value="" disabled>{t("Choose a category")}</option>
                  {categories.data.map((category: Category) => <option key={category.id} value={category.id}>{domainText(category.name, t)}</option>)}
                </select>
              </label>
              <FormField label={t("Required Quantity")} name="requiredQuantity" type="number" min={1} max={999999999} step={1} required />
              <FormField label={t("Packaging Unit")} name="unit" required maxLength={40} />
              <FormField label={t("Needed By Date")} name="requiredDate" type="date" required />
              <FormField label={t("Target Crop / Purpose")} name="crop" required maxLength={150} />
              <label className="block space-y-1.5 sm:col-span-2"><span className="block text-xs font-semibold">{t("Additional Message for Dealers")}</span>
                <textarea className={fieldClass} name="additionalMessage" rows={3} maxLength={1000} />
              </label>
              <div className="space-y-3 sm:col-span-2">
                <FormError message={error} />
                <SubmitButton label={t("Submit Requirement")} pendingLabel={t("Submitting…")} pending={pending} />
              </div>
            </fieldset>
          </form>
        )}
    </Modal>
  )
}

function RequirementQuotes({ requirement, onClose }: { requirement: Requirement; onClose: () => void }) {
  const { money, date, t } = useI18n()
  const load = useCallback((signal: AbortSignal) => getQuotes(requirement.id, signal), [requirement.id])
  const quotes = useResource(load)
  return (
    <Modal title={t('Quotes for {product}', { product: requirement.product })} onClose={onClose}>
      {quotes.data === null ? <ResourceStatus error={quotes.error} retry={quotes.reload} loading={t("Loading quotes…")} />
        : quotes.data.length === 0 ? <p className="text-sm text-slate-600">{t("No quotes received yet.")}</p>
        : quotes.data.map(quote => (
          <article className={transactionCard} key={quote.id}>
            <h3 className="font-bold">{quote.shopName}</h3>
            <p className="text-sm">{money(quote.quotePrice)}{t("· Available")}{' '}{date(quote.availableDate)}</p>
            {quote.notes && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{quote.notes}</p>}
          </article>
        ))}
    </Modal>
  )
}
