import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/common/Modal'
import { FormError, FormField, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { ProductSearchField, ProductTable } from '../../components/shared/CatalogView'
import { useResource } from '../../hooks/useResource'
import { getInventory, matchesProduct, stockLabels, updateStock, type Product, type StockStatus } from '../../services/catalogService'

type View = 'inventory' | 'low-stock' | 'expiry'
const headings = { inventory: 'Inventory Management', 'low-stock': 'Low Stock Alerts', expiry: 'Batch Expiry Tracking' }
const expirySections = [
  { id: 'EXPIRED', title: 'Expired products' },
  { id: 'WITHIN_30_DAYS', title: 'Expiring within 30 days' },
  { id: 'WITHIN_60_DAYS', title: 'Expiring in 31–60 days' },
] as const

export function InventoryPage({ view }: { view: View }) {
  const { t, number } = useI18n()
  const resource = useResource(getInventory)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<StockStatus | ''>('')
  const [selection, setSelection] = useState<{ product: Product; action: 'stock' | 'restock' } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const products = resource.data
  const visible = products?.filter(product => matchesProduct(product, query)
    && (!filter || product.status === filter)
    && (view !== 'low-stock' || product.status === 'LOW_STOCK' || product.status === 'OUT_OF_STOCK'))
  const restock = selection?.action === 'restock'

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selection || !products || busy) return
    const quantity = Number(new FormData(event.currentTarget).get('quantity'))
    setBusy(true)
    setError('')
    try {
      const saved = await updateStock(selection.product.id, quantity, selection.action)
      resource.replace(products.map(product => product.id === saved.id ? saved : product))
      setSelection(null)
      setNotice('Stock updated.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to update stock.')
    } finally { setBusy(false) }
  }

  function open(product: Product, action: 'stock' | 'restock') {
    setError('')
    setSelection({ product, action })
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t(headings[view])}</h1>
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(notice)}</p>}
      {products && visible ? (
        <>
          {view === 'inventory' && (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {(Object.entries(stockLabels) as [StockStatus, string][]).map(([status, label]) => (
                <div key={status} className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold text-slate-600">{t(label)}</p>
                  <p className="mt-1 text-xl font-bold">{products.filter(product => product.status === status).length}</p>
                </div>
              ))}
            </div>
          )}
          <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_auto]">
            <ProductSearchField value={query} onChange={setQuery} />
            {view === 'inventory' && <select aria-label={t("Stock status")} className={fieldClass} value={filter} onChange={event => setFilter(event.target.value as StockStatus | '')}>
              <option value="">{t("All stock statuses")}</option>
              {Object.entries(stockLabels).map(([status, label]) => <option value={status} key={status}>{t(label)}</option>)}
            </select>}
          </div>
          {view === 'expiry' ? expirySections.map(section => (
            <section key={section.id} className="space-y-3">
              <h2 className="font-bold">{t(section.title)}</h2>
              <ProductTable products={visible.filter(product => product.expiryStatus === section.id)} />
            </section>
          )) : (
            <ProductTable products={visible} actions={product => (
              <div className="flex gap-2">
                {view === 'inventory' && <button type="button" onClick={() => open(product, 'stock')} className="rounded-lg bg-slate-100 px-3 py-2 font-semibold">{t("Update Stock")}</button>}
                <button type="button" onClick={() => open(product, 'restock')} className="rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-800">{t("Restock")}</button>
              </div>
            )} />
          )}
        </>
      ) : <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading inventory…")} />}
      {selection && (
        <Modal title={restock ? t("Restock Product") : t("Update Stock")} busy={busy} onClose={() => setSelection(null)}>
          <p className="text-sm"><strong>{selection.product.name}</strong> · {number(selection.product.availableQuantity)} {domainText(selection.product.unit, t)}{' '}{t("on hand")}</p>
          <FormError message={error} />
          <form onSubmit={save} className="space-y-4">
            <FormField label={restock ? t("Quantity to add") : t("New stock quantity")} name="quantity" type="number" step="1"
              min={restock ? 1 : 0} max={2147483647} defaultValue={restock ? undefined : selection.product.availableQuantity} required />
            <div className="flex justify-end gap-2">
              <button type="button" disabled={busy} onClick={() => setSelection(null)} className="rounded-lg border px-4 py-2 text-sm">{t("Cancel")}</button>
              <button type="submit" disabled={busy} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white">{busy ? t("Saving…") : restock ? t("Restock") : t("Save Stock")}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
