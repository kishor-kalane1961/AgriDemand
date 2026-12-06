import { apiRequest } from './api'

export type RequirementStatus = 'PENDING' | 'RESPONDED' | 'FULFILLED'
export type EnquiryStatus = 'PENDING' | 'RESPONDED' | 'CONVERTED_TO_ORDER'
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'READY' | 'COMPLETED' | 'CANCELLED'
export type Delivery = 'SHOP_PICKUP' | 'FARM_DELIVERY'
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'UPI_ONLINE' | 'KISAN_CREDIT_CARD'
export type OrderScope = 'farmer' | 'shop' | 'admin'

export interface RequirementInput {
  product: string
  categoryId: number
  requiredQuantity: number
  unit: string
  requiredDate: string
  crop: string
  additionalMessage: string
}

export interface Requirement extends Omit<RequirementInput, 'categoryId'> {
  id: number
  category: string
  status: RequirementStatus
  createdAt: string
}

export interface Quote {
  id: number
  shopName: string
  quotePrice: number
  availableDate: string
  notes: string | null
  date: string
}

export interface Enquiry {
  id: number
  productId: number | null
  productName: string
  farmerName: string
  farmerPhone: string | null
  shopName: string
  quantity: number
  unit: string
  message: string
  status: EnquiryStatus
  responseMessage: string | null
  responseDate: string | null
  date: string
}

export interface Checkout {
  productId: number
  quantity: number
  deliveryType: Delivery
  deliveryAddress: string
  paymentMethod: PaymentMethod
  requestKey: string
}

export interface Order {
  id: number
  orderNumber: string
  enquiryId: number | null
  farmerName: string
  farmerPhone: string | null
  shopName: string
  items: { productId: number; productName: string; category: string; quantity: number; unit: string; unitPrice: number; total: number }[]
  subtotal: number
  deliveryFee: number
  totalAmount: number
  orderDate: string
  status: OrderStatus
  deliveryType: Delivery
  deliveryAddress: string
  paymentMethod: PaymentMethod
  paymentStatus: 'PENDING' | 'PAID'
  trackingSteps: { status: OrderStatus; recordedAt: string }[]
}

export interface SalesReport {
  today: number
  week: number
  month: number
  financialYear: number
  categorySales: Record<string, number>
  orders: Order[]
}

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: 'Pending', CONFIRMED: 'Confirmed', PROCESSING: 'Processing', READY: 'Ready',
  COMPLETED: 'Completed', CANCELLED: 'Cancelled',
}
export const deliveryLabels: Record<Delivery, string> = { SHOP_PICKUP: 'Shop Pickup', FARM_DELIVERY: 'Direct Farm Delivery' }
export const paymentStatusLabels = { PENDING: 'Pending', PAID: 'Paid' } as const
export const paymentLabels: Record<PaymentMethod, string> = {
  CASH_ON_DELIVERY: 'Cash on Delivery / Pickup', UPI_ONLINE: 'UPI / Online', KISAN_CREDIT_CARD: 'Kisan Credit Card',
}

const requirementPath = '/api/farmer/requirements'
const orderPath = (scope: OrderScope) => '/api/' + scope + '/orders'
const enquiryPath = (scope: 'farmer' | 'shop') => '/api/' + scope + '/enquiries'

export const getRequirements = (signal?: AbortSignal) => apiRequest<Requirement[]>(requirementPath, { signal })
export const addRequirement = (body: RequirementInput) => write<Requirement>(requirementPath, body)
export const getQuotes = (id: number, signal?: AbortSignal) => apiRequest<Quote[]>(requirementPath + '/' + id + '/responses', { signal })
export const getEnquiries = (scope: 'farmer' | 'shop', signal?: AbortSignal) => apiRequest<Enquiry[]>(enquiryPath(scope), { signal })
export const sendEnquiry = (body: { productId: number; quantity: number; message: string; requestKey: string }) => write<Enquiry>(enquiryPath('farmer'), body)
export const replyToEnquiry = (id: number, message: string) => write<Enquiry>(enquiryPath('shop') + '/' + id + '/respond', { message })
export const convertEnquiry = (id: number) => write<Order>(enquiryPath('shop') + '/' + id + '/convert-to-order')
export const getOrders = (scope: OrderScope, signal?: AbortSignal) => apiRequest<Order[]>(orderPath(scope), { signal })
export const getOrder = (scope: Exclude<OrderScope, 'admin'>, id: string, signal?: AbortSignal) =>
  apiRequest<Order>(orderPath(scope) + '/' + encodeURIComponent(id), { signal })
export const placeOrder = (body: Checkout) => write<Order>(orderPath('farmer'), body)
export const updateOrderStatus = (id: number, status: OrderStatus) => write<Order>(orderPath('shop') + '/' + id + '/status', { status }, 'PUT')
export const getSales = (signal?: AbortSignal) => apiRequest<SalesReport>('/api/shop/sales', { signal })

function write<T>(endpoint: string, body?: object, method = 'POST') {
  return apiRequest<T>(endpoint, { method, body: body === undefined ? undefined : JSON.stringify(body) })
}
