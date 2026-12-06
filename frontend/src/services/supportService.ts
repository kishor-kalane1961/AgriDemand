import { apiRequest } from './api'

export type SupportStatus = 'PENDING' | 'RESOLVED'
export type ReplyDelivery = 'QUEUED' | 'SENT' | 'FAILED'

interface SupportSummary {
  id: number
  name: string
  email: string
  role: string
  subject: string
  status: SupportStatus
  createdAt: string
  statusUpdatedAt: string | null
}

interface SupportReply {
  id: number
  authorEmail: string
  body: string
  delivery: ReplyDelivery
  createdAt: string
  deliveryUpdatedAt: string | null
}

interface SupportDetail {
  summary: SupportSummary
  message: string
  replies: SupportReply[]
}

interface SupportPage {
  items: SupportSummary[]
  page: number
  totalPages: number
}

const path = '/api/admin/support-messages'

export function listSupportMessages(query: string, status: SupportStatus | '', page: number, signal: AbortSignal) {
  const params = new URLSearchParams({ q: query, page: String(page) })
  if (status) params.set('status', status)
  return apiRequest<SupportPage>(path + '?' + params, { signal })
}

export function getSupportMessage(id: number, signal: AbortSignal) {
  return apiRequest<SupportDetail>(path + '/' + id, { signal })
}

export function sendSupportReply(id: number, body: string) {
  return apiRequest<SupportReply>(path + '/' + id + '/replies', { method: 'POST', body: JSON.stringify({ body }) })
}

export function setSupportStatus(id: number, status: SupportStatus) {
  return apiRequest<SupportDetail>(path + '/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status }) })
}
