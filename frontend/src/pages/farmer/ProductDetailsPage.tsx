import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { ArrowLeft, MapPin } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductActions } from '../../components/shared/ProductActions'
import { Badge } from '../../components/common/Badge'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { ProductImage, ProductStatus } from '../../components/shared/CatalogView'
import { useResource } from '../../hooks/useResource'
import { getProduct } from '../../services/catalogService'

export function ProductDetailsPage() {
  const { id = '' } = useParams()
  return <ProductDetails key={id} id={id} />
}

function ProductDetails({ id }: { id: string }) {
  const { t, money, number, date } = useI18n()
  const load = useCallback((signal: AbortSignal) => getProduct('farmer', id, signal), [id])
  const resource = useResource(load)
  const product = resource.data
  return (
    <div className="space-y-5">
      <Link to="/farmer/products" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800"><ArrowLeft size={16} />{t("Back to products")}</Link>
      {product ? (
        <article className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2">
          <div className="grid min-h-48 place-items-center overflow-hidden bg-emerald-50"><ProductImage product={product} /></div>
          <div className="space-y-4 p-6 sm:p-8">
            <div className="flex flex-wrap gap-2"><Badge variant="info">{domainText(product.category, t)}</Badge><ProductStatus product={product} /></div>
            <h1 className="text-2xl font-bold">{product.name}</h1>
            {product.description && <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{product.description}</p>}
            <p className="text-lg font-bold text-emerald-800">{money(product.price)} / {domainText(product.unit, t)}</p>
            <p className="text-sm">{number(product.availableQuantity)} {domainText(product.unit, t)}{' '}{t("available")}</p>
            {product.manufacturer && <p className="text-sm">{t("Manufacturer ·")}{' '}{product.manufacturer}</p>}
            {product.suitableCrops && <p className="text-sm">{t("Suitable crops ·")}{' '}{product.suitableCrops}</p>}
            {product.expiryDate && <p className="text-sm">{t("Expiry ·")}{' '}{date(product.expiryDate)}</p>}
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <p className="flex items-center gap-2 font-bold"><MapPin size={16} className="text-emerald-700" /> {product.shopName}</p>
              <p className="mt-1 text-slate-600">{[product.shopAddress, product.shopCity, product.shopDistrict, product.shopState].join(', ')}</p>
            </div>
            <ProductActions key={product.id} product={product} />
          </div>
        </article>
      ) : <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading product…")} />}
    </div>
  )
}
