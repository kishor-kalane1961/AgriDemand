import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { Package, Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Badge } from '../common/Badge'
import { fieldClass } from '../common/PublicForm'
import { stockLabels, type Category, type Product } from '../../services/catalogService'

export function ProductImage({ product }: { product: Pick<Product, 'image' | 'name'> }) {
  const [failedImage, setFailedImage] = useState<string | null>(null)
  return product.image && product.image !== failedImage ? (
    <img src={product.image} alt={product.name} onError={() => setFailedImage(product.image)} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
  ) : <Package size={26} className="text-emerald-700" aria-hidden="true" />
}

export function ProductStatus({ product }: { product: Product }) {
  const { t } = useI18n()
  const variant = { IN_STOCK: 'success', LOW_STOCK: 'warning', OUT_OF_STOCK: 'danger', EXPIRING_SOON: 'warning' } as const
  return <Badge variant={product.expiryStatus === 'EXPIRED' ? 'danger' : variant[product.status]}>
    {t(product.expiryStatus === 'EXPIRED' ? t("Expired") : stockLabels[product.status])}
  </Badge>
}

export function CategoryFilters({ categories, value, onChange }: {
  categories: Category[]
  value: number | null
  onChange: (value: number | null) => void
}) {
  const { t } = useI18n()
  const choices = [{ id: null, name: 'All Categories' }, ...categories]
  return (
    <div className="flex flex-wrap gap-2" aria-label={t("Product categories")}>
      {choices.map(category => (
        <button key={category.id ?? 'all'} type="button" aria-pressed={category.id === value}
          onClick={() => onChange(category.id)}
          className={`rounded-full border border-transparent px-4 py-2 text-[15px] font-semibold ${category.id === value ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'}`}>
          {domainText(category.name, t)}
        </button>
      ))}
    </div>
  )
}

export function ProductSearchField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useI18n()
  return (
    <label className="relative block">
      <span className="sr-only">{t("Search products")}</span>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
      <input type="search" value={value} onChange={event => onChange(event.target.value)}
        placeholder={t("Search products")} className={`${fieldClass} pl-9`} />
    </label>
  )
}

export function ProductTable({ products, actions, showShop = false }: {
  products: Product[]
  actions?: (product: Product) => ReactNode
  showShop?: boolean
}) {
  const { t, money, number, date } = useI18n()
  if (products.length === 0) return <p className="ui-card text-slate-600">{t("No products match this view.")}</p>
  return (
    <div className="ui-card ui-card-flush overflow-x-auto">
      <table className="w-full min-w-[720px] text-left">
        <thead className="bg-slate-50 text-slate-600"><tr>
          <th scope="col" className="p-4">{t("Product")}</th>
          {showShop && <th scope="col" className="p-4">{t("Shop")}</th>}
          <th scope="col" className="p-4">{t("Price")}</th>
          <th scope="col" className="p-4">{t("Stock")}</th>
          <th scope="col" className="p-4">{t("Threshold")}</th>
          <th scope="col" className="p-4">{t("Expiry")}</th>
          <th scope="col" className="p-4">{t("Status")}</th>
          {actions && <th scope="col" className="p-4">{t("Actions")}</th>}
        </tr></thead>
        <tbody className="divide-y divide-slate-100">
          {products.map(product => (
            <tr key={product.id}>
              <td className="p-4"><div className="flex items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-emerald-50"><ProductImage product={product} /></div>
                <div><p className="font-bold">{product.name}</p><p className="text-slate-500">{domainText(product.category, t)}{product.manufacturer ? ` · ${product.manufacturer}` : ''}</p></div>
              </div></td>
              {showShop && <td className="p-4">{product.shopName}</td>}
              <td className="p-4">{money(product.price)} / {domainText(product.unit, t)}</td>
              <td className="p-4 font-semibold">{number(product.availableQuantity)} {domainText(product.unit, t)}</td>
              <td className="p-4">{number(product.minStockThreshold)}</td>
              <td className="whitespace-nowrap p-4">{product.expiryDate ? date(product.expiryDate) : '—'}</td>
              <td className="p-4"><ProductStatus product={product} /></td>
              {actions && <td className="p-4">{actions(product)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
