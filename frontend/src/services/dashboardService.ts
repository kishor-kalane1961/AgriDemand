import { apiRequest } from './api'
import type { OrderStatus } from './transactionService'

export interface Measure { label: string; value: number }
export interface StatusCount<T extends string = string> { status: T; total: number }
export interface RecentOrder { id: number; farmer: string; shop: string; product: string; status: OrderStatus; amount: number; date: string }
interface ProductPreview { id: number; name: string; category: string; shopName: string; image: string | null; price: number; quantity: number; unit: string; threshold: number }
interface Inventory { products: number; lowStock: number; outOfStock: number; expiring: number; expired: number; value: number }
interface OrderStats { orders: StatusCount<OrderStatus>[] }

export interface FarmerDashboardData extends OrderStats {
  profile: { name: string; village: string | null; district: string | null; state: string | null; acres: number | null }
  cropStats: { crops: number; active: number; acreage: number }
  crops: { id: number; name: string; variety: string; season: string; stage: string; acres: number; harvest: string; health: string }[]
  products: ProductPreview[]
  requirements: StatusCount[]
  enquiries: StatusCount[]
  recentOrders: RecentOrder[]
}

export interface ShopDashboardData extends OrderStats {
  inventory: Inventory
  enquiries: StatusCount[]
  monthlySales: number
  monthlyCategorySales: Measure[]
  salesTrend: Measure[]
  restock: ProductPreview[]
  recentOrders: RecentOrder[]
}

export type Period = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'
export interface ShopAnalyticsData extends OrderStats {
  from: string
  through: string
  completedSales: number
  salesTrend: Measure[]
  productSales: Measure[]
  categorySales: Measure[]
  stockByCategory: Measure[]
  inventory: Inventory
}

export interface AdminDashboardData extends OrderStats {
  accounts: { role: 'FARMER' | 'SHOP_OWNER'; enabled: boolean; total: number }[]
  verification: StatusCount[]
  categories: number
  products: number
  crops: number
  completedTrade: number
  cropAcreage: Measure[]
  regionalAcreage: Measure[]
  productsByCategory: Measure[]
  activity: { label: string; registrations: number; orders: number }[]
  pendingShops: { id: number; name: string; district: string }[]
  recentRegistrations: { id: number; name: string; role: 'FARMER' | 'SHOP_OWNER'; date: string }[]
}

export const getFarmerDashboard = (signal?: AbortSignal) => apiRequest<FarmerDashboardData>('/api/farmer/dashboard', { signal })
export const getShopDashboard = (signal?: AbortSignal) => apiRequest<ShopDashboardData>('/api/shop/dashboard', { signal })
export const getAdminDashboard = (signal?: AbortSignal) => apiRequest<AdminDashboardData>('/api/admin/dashboard', { signal })
export const getAdminAnalytics = (signal?: AbortSignal) => apiRequest<AdminDashboardData>('/api/admin/analytics', { signal })
export const getShopAnalytics = (period: Period, signal?: AbortSignal) =>
  apiRequest<ShopAnalyticsData>('/api/shop/analytics?period=' + period, { signal })

export function countStatus(groups: StatusCount[], status: string) {
  return groups.find(group => group.status === status)?.total ?? 0
}

export function countAll(groups: { total: number }[]) {
  return groups.reduce((total, group) => total + group.total, 0)
}

export function countActiveOrders(orders: StatusCount<OrderStatus>[]) {
  return countAll(orders) - countStatus(orders, 'COMPLETED') - countStatus(orders, 'CANCELLED')
}
