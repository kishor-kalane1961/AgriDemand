import { apiRequest } from './api'

export type NotificationScope = 'farmer' | 'shop'

export interface PortalNotification {
  id: number
  type: 'ORDER_RECEIVED' | 'ORDER_STATUS' | 'ENQUIRY_RECEIVED' | 'SHOP_VERIFICATION' | 'LOW_STOCK' | 'EXPIRY'
  title: string
  message: string
  destination: string
  createdAt: string
  readAt: string | null
}

export interface Inbox {
  items: PortalNotification[]
  unread: number
  nextBefore: number | null
}

export function getNotifications(scope: NotificationScope, signal?: AbortSignal, before?: number) {
  return apiRequest<Inbox>('/api/' + scope + '/notifications' + (before === undefined ? '' : '?before=' + before), { signal })
}

export function markNotificationRead(scope: NotificationScope, id: number) {
  return apiRequest<void>('/api/' + scope + '/notifications/' + id + '/read', { method: 'PATCH' })
}
