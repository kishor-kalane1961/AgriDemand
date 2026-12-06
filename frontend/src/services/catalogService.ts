import { apiRequest } from './api'

export type CatalogScope = 'shop' | 'admin' | 'farmer'
export type ManagementScope = Exclude<CatalogScope, 'farmer'>
export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'EXPIRING_SOON'
export type ExpiryStatus = 'EXPIRED' | 'WITHIN_30_DAYS' | 'WITHIN_60_DAYS' | 'CURRENT' | 'NO_EXPIRY'

export interface Category { id: number; name: string; productCount: number }

export interface ProductInput {
  name: string
  categoryId: number
  shopOwnerId?: number
  description: string
  price: number
  availableQuantity: number
  minStockThreshold: number
  unit: string
  expiryDate: string | null
  image: string
  suitableCrops: string
  manufacturer: string
}

export interface Product extends Omit<ProductInput, 'shopOwnerId' | 'description' | 'image' | 'suitableCrops' | 'manufacturer'> {
  id: number
  category: string
  shopOwnerId: number
  shopName: string
  shopAddress: string
  shopCity: string
  shopDistrict: string
  shopState: string
  description: string | null
  image: string | null
  suitableCrops: string | null
  manufacturer: string | null
  status: StockStatus
  expiryStatus: ExpiryStatus
}

export const stockLabels: Record<StockStatus, string> = {
  IN_STOCK: 'In Stock', LOW_STOCK: 'Low Stock', OUT_OF_STOCK: 'Out of Stock', EXPIRING_SOON: 'Expiring Soon',
}

export function getProducts(scope: CatalogScope, signal?: AbortSignal) {
  return apiRequest<Product[]>(`/api/${scope}/products`, { signal })
}

export function getProduct(scope: CatalogScope, id: string, signal?: AbortSignal) {
  return apiRequest<Product>(`/api/${scope}/products/${encodeURIComponent(id)}`, { signal })
}

export function getCategories(scope: CatalogScope, signal?: AbortSignal) {
  return apiRequest<Category[]>(`/api/${scope}/categories`, { signal })
}

export function saveProduct(scope: ManagementScope, body: ProductInput, id?: number) {
  return apiRequest<Product>(`/api/${scope}/products${id === undefined ? '' : '/' + id}`, {
    method: id === undefined ? 'POST' : 'PUT', body: JSON.stringify(body),
  })
}

export function deleteProduct(scope: ManagementScope, id: number) {
  return apiRequest<void>(`/api/${scope}/products/${id}`, { method: 'DELETE' })
}

export function addCategory(name: string) {
  return apiRequest<Category>('/api/admin/categories', { method: 'POST', body: JSON.stringify({ name }) })
}

export function deleteCategory(id: number) {
  return apiRequest<void>(`/api/admin/categories/${id}`, { method: 'DELETE' })
}

export function getInventory(signal?: AbortSignal) {
  return apiRequest<Product[]>('/api/shop/inventory', { signal })
}

export function updateStock(id: number, quantity: number, action: 'stock' | 'restock') {
  return apiRequest<Product>(`/api/shop/products/${id}/${action}`, {
    method: action === 'stock' ? 'PUT' : 'POST', body: JSON.stringify({ quantity }),
  })
}

const formatAmount = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
export function money(amount: number) { return formatAmount.format(amount) }

export function matchesProduct(product: Product, query: string) {
  const search = query.trim().toLowerCase()
  return [product.name, product.category, product.manufacturer, product.shopName, product.suitableCrops]
    .some(value => value?.toLowerCase().includes(search))
}
