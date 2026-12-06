import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Modal } from '../../components/common/Modal'
import { FormError, FormField, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { CategoryFilters, ProductSearchField, ProductTable } from '../../components/shared/CatalogView'
import { useResource } from '../../hooks/useResource'
import { getAdminShops } from '../../services/adminAccountService'
import { deleteProduct, getCategories, getProducts, matchesProduct, saveProduct, type ManagementScope, type Product } from '../../services/catalogService'

async function loadShop(signal: AbortSignal) {
  const [products, categories] = await Promise.all([getProducts('shop', signal), getCategories('shop', signal)])
  return { products, categories, shops: [] }
}

async function loadAdmin(signal: AbortSignal) {
  const [products, categories, shops] = await Promise.all([getProducts('admin', signal), getCategories('admin', signal), getAdminShops(signal)])
  return { products, categories, shops: shops.filter(account => account.profile) }
}

export function ProductManagementPage({ scope }: { scope: ManagementScope }) {
  const { t } = useI18n()
  const resource = useResource(scope === 'admin' ? loadAdmin : loadShop)
  const data = resource.data
  const location = useLocation()
  const navigate = useNavigate()
  const directAdd = scope === 'shop' && location.pathname.endsWith('/new')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const canAdd = Boolean(data?.categories.length && (scope === 'shop' || data.shops.length))

  function close() {
    setError('')
    setAdding(false)
    setEditing(null)
    setDeleting(null)
    if (directAdd) navigate('/shop/products', { replace: true })
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!data || busy) return
    const values = new FormData(event.currentTarget)
    const read = (key: string) => String(values.get(key) ?? '').trim()
    setBusy(true)
    setError('')
    try {
      const saved = await saveProduct(scope, {
        name: read('name'), categoryId: Number(read('categoryId')), shopOwnerId: read('shopOwnerId') ? Number(read('shopOwnerId')) : undefined,
        description: read('description'), price: Number(read('price')), availableQuantity: Number(read('availableQuantity')),
        minStockThreshold: Number(read('minStockThreshold')), unit: read('unit'), expiryDate: read('expiryDate') || null,
        image: read('image'), suitableCrops: read('suitableCrops'), manufacturer: read('manufacturer'),
      }, editing?.id)
      resource.replace({ ...data, products: editing ? data.products.map(product => product.id === saved.id ? saved : product) : [saved, ...data.products] })
      const message = editing ? 'Product updated.' : 'Product added.'
      setNotice(message)
      if (directAdd) {
        setError('')
        navigate('/shop/products', { replace: true, state: { productNotice: message } })
      } else close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to save the product.')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!data || !deleting || busy) return
    setBusy(true)
    setError('')
    try {
      await deleteProduct(scope, deleting.id)
      resource.replace({ ...data, products: data.products.filter(product => product.id !== deleting.id) })
      setNotice('Product deleted.')
      close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to delete the product.')
    } finally {
      setBusy(false)
    }
  }

  const missingProductSetup = !data?.categories.length
    ? 'An administrator must add a category before you can create a product.'
    : 'A shop profile is required before you can create a product.'
  const addClass = 'inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50'
  const cancelClass = 'rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold'
  const status = notice || location.state?.productNotice

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("Product Management")}</h1>
        {scope === 'shop' && canAdd ? (
          <Link to="/shop/products/new" className={addClass}><Plus size={16} />{t("Add Product")}</Link>
        ) : (
          <button type="button" disabled={!canAdd} onClick={() => { setError(''); setAdding(true) }} className={addClass}><Plus size={16} />{t("Add Product")}</button>
        )}
      </header>
      {status && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(status)}</p>}
      {data ? (
        <>
          {!canAdd && <p className="text-sm text-slate-600">{t(missingProductSetup)}</p>}
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <ProductSearchField value={query} onChange={setQuery} />
            <CategoryFilters categories={data.categories} value={category} onChange={setCategory} />
          </div>
          <ProductTable showShop={scope === 'admin'} products={data.products.filter(product => (category === null || product.categoryId === category) && matchesProduct(product, query))}
            actions={product => <div className="flex gap-2">
              <button type="button" onClick={() => { setError(''); setEditing(product) }} className="rounded-lg bg-slate-100 px-2.5 py-2 font-semibold">{t("Edit")}</button>
              <button type="button" onClick={() => { setError(''); setDeleting(product) }} className="rounded-lg bg-rose-50 px-2.5 py-2 font-semibold text-rose-800">{t("Delete")}</button>
            </div>} />
        </>
      ) : <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading products…")} />}
      {data && (directAdd || adding || editing) && (
        <Modal title={editing ? t("Edit Product") : t("Add Product")} busy={busy} onClose={close}>
          <FormError message={error} />
          {!editing && !canAdd ? <p className="text-sm text-slate-700">{t(missingProductSetup)}</p> : (
            <form onSubmit={save} className="space-y-4">
              <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
                <FormField label={t("Product name")} name="name" defaultValue={editing?.name} required maxLength={150} />
                <label className="block space-y-1.5"><span className="block text-xs font-semibold">{t("Category")}</span>
                  <select name="categoryId" defaultValue={editing?.categoryId ?? ''} required className={fieldClass}>
                    <option value="" disabled>{t("Choose a category")}</option>
                    {data.categories.map(item => <option value={item.id} key={item.id}>{domainText(item.name, t)}</option>)}
                  </select>
                </label>
                {scope === 'admin' && !editing && (
                  <label className="block space-y-1.5 sm:col-span-2"><span className="block text-xs font-semibold">{t("Shop owner")}</span>
                    <select name="shopOwnerId" defaultValue="" required className={fieldClass}>
                      <option value="" disabled>{t("Choose a shop")}</option>
                      {data.shops.map(account => <option key={account.userId} value={account.userId}>{account.profile?.shopName} · {account.fullName}</option>)}
                    </select>
                  </label>
                )}
                <FormField label={t("Price (₹)")} name="price" type="number" min="0.01" max="9999999999.99" step="0.01" defaultValue={editing?.price} required />
                <FormField label={t("Unit")} name="unit" defaultValue={editing?.unit} maxLength={40} required />
                <FormField label={t("Available quantity")} name="availableQuantity" type="number" min="0" max="2147483647" step="1" defaultValue={editing?.availableQuantity ?? 0} required />
                <FormField label={t("Minimum stock threshold")} name="minStockThreshold" type="number" min="0" max="2147483647" step="1" defaultValue={editing?.minStockThreshold ?? 0} required />
                <FormField label={t("Expiry date")} name="expiryDate" type="date" defaultValue={editing?.expiryDate ?? ''} />
                <FormField label={t("Manufacturer")} name="manufacturer" defaultValue={editing?.manufacturer ?? ''} maxLength={150} />
                <FormField label={t("Image URL")} name="image" type="url" defaultValue={editing?.image ?? ''} maxLength={1000} />
                <FormField label={t("Suitable crops (comma-separated)")} name="suitableCrops" defaultValue={editing?.suitableCrops ?? ''} maxLength={500} />
                <label className="block space-y-1.5 sm:col-span-2"><span className="block text-xs font-semibold">{t("Description")}</span>
                  <textarea name="description" defaultValue={editing?.description ?? ''} maxLength={2000} rows={3} className={fieldClass} />
                </label>
              </fieldset>
              <div className="flex justify-end gap-2">
                <button type="button" disabled={busy} onClick={close} className={cancelClass}>{t("Cancel")}</button>
                <button type="submit" disabled={busy} className={addClass}>{busy ? t("Saving…") : t("Save Product")}</button>
              </div>
            </form>
          )}
        </Modal>
      )}
      {deleting && (
        <Modal title={t("Delete Product")} busy={busy} onClose={close}>
          <p className="text-sm">{t("Delete")}{' '}<strong>{deleting.name}</strong>{t("from the catalog?")}</p>
          <FormError message={error} />
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy} onClick={close} className={cancelClass}>{t("Cancel")}</button>
            <button type="button" disabled={busy} onClick={() => void remove()} className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white">{t("Delete Product")}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
