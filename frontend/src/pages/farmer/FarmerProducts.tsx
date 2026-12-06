import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductActions } from '../../components/shared/ProductActions'
import { transactionSecondary } from '../../components/shared/TransactionView'
import { SubmittedEnquiries } from '../transactions/EnquiriesPage'
import { Badge } from '../../components/common/Badge'
import { FormField, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { CategoryFilters, ProductImage, ProductSearchField, ProductStatus } from '../../components/shared/CatalogView'
import { useResource } from '../../hooks/useResource'
import { getCategories, getProducts, matchesProduct, type StockStatus } from '../../services/catalogService'

async function load(signal: AbortSignal) {
  const [products, categories] = await Promise.all([getProducts('farmer', signal), getCategories('farmer', signal)])
  return { products, categories }
}

export default function FarmerProducts() {
  const { t, money, number } = useI18n()
  const resource = useResource(load)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<number | null>(null)
  const [availability, setAvailability] = useState<StockStatus | ''>('')
  const [price, setPrice] = useState('')
  const data = resource.data
  const products = data?.products.filter(product => matchesProduct(product, query)
    && (category === null || product.categoryId === category)
    && (!availability || product.status === availability)
    && (!price || product.price <= Number(price)))

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("Agri Input Marketplace")}</h1>
        <button type="button" className={transactionSecondary} onClick={() => setSearchParams({ enquiries: 'open' })}>{t("My Submitted Enquiries")}</button>
      </header>
      {searchParams.get('enquiries') === 'open' && <SubmittedEnquiries onClose={() => setSearchParams({}, { replace: true })} />}
      {data && products ? (
        <>
          <div className="ui-card space-y-4">
            <ProductSearchField value={query} onChange={setQuery} />
            <CategoryFilters categories={data.categories} value={category} onChange={setCategory} />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5"><span className="block text-xs font-semibold">{t("Availability")}</span>
                <select value={availability} onChange={event => setAvailability(event.target.value as StockStatus | '')} className={fieldClass}>
                  <option value="">{t("All statuses")}</option><option value="IN_STOCK">{t("In Stock Only")}</option><option value="LOW_STOCK">{t("Low Stock")}</option>
                </select>
              </label>
              <FormField label={t("Maximum price (₹)")} type="number" min={0} step="0.01" value={price} onChange={event => setPrice(event.target.value)} />
            </div>
          </div>
          {products.length === 0 ? <p className="ui-card text-slate-600">{t("No products match your search.")}</p> : (
            <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map(product => (
                <article key={product.id} className="ui-card ui-card-flush ui-card-interactive flex flex-col overflow-hidden">
                  <div className="grid aspect-[16/8] place-items-center overflow-hidden bg-emerald-50"><ProductImage product={product} /></div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex flex-wrap justify-between gap-2"><Badge variant="info">{domainText(product.category, t)}</Badge><ProductStatus product={product} /></div>
                    <h2 className="ui-card-title">{product.name}</h2>
                    <p className="ui-caption flex items-center gap-1.5 text-slate-600"><MapPin size={16} className="shrink-0" />{product.shopName} · {product.shopCity}</p>
                    <p className="font-semibold text-emerald-800">{money(product.price)} / {domainText(product.unit, t)} · {number(product.availableQuantity)}{' '}{t("available")}</p>
                    {product.suitableCrops && <p className="ui-caption text-slate-600">{t("Suitable crops ·")}{' '}{product.suitableCrops}</p>}
                    <Link to={`/farmer/products/${product.id}`} className="ui-button ui-button-secondary mt-auto self-start">{t("View Details")}</Link>
                    <ProductActions product={product} />
                  </div>
                </article>
              ))}
            </section>
          )}
        </>
      ) : <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading products…")} />}
    </div>
  )
}
