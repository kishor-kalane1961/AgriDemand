import { apiRequest } from './api'
import type { FarmerProfile } from './farmerProfileService'
import type { ShopProfile, VerificationStatus } from './shopProfileService'

interface AccountIdentity {
  userId: number
  fullName: string
  email: string
  mobileNumber: string | null
  enabled: boolean
}

export interface AdminFarmer extends AccountIdentity {
  profile: FarmerProfile | null
  crops: { id: number; name: string; landArea: number }[]
}

export interface AdminShop extends AccountIdentity {
  profile: ShopProfile | null
}

export type AdminAccount = AdminFarmer | AdminShop
export type AccountDirectory = 'farmers' | 'shops'
export type VerificationDecision = Exclude<VerificationStatus, 'PENDING'>

export function getAdminFarmers(signal?: AbortSignal) {
  return apiRequest<AdminFarmer[]>('/api/admin/farmers', { signal })
}

export function getAdminShops(signal?: AbortSignal) {
  return apiRequest<AdminShop[]>('/api/admin/shops', { signal })
}

export function getAdminAccount(directory: AccountDirectory, userId: number, signal?: AbortSignal) {
  return apiRequest<AdminAccount>(`/api/admin/${directory}/${userId}`, { signal })
}

export function setAccountStatus(directory: AccountDirectory, userId: number, enabled: boolean) {
  return apiRequest<AdminAccount>(`/api/admin/${directory}/${userId}/status`, {
    method: 'PATCH', body: JSON.stringify({ enabled }),
  })
}

export function verifyShop(userId: number, status: VerificationDecision, notes?: string) {
  return apiRequest<AdminShop>(`/api/admin/shops/${userId}/verify`, { method: 'PUT', body: JSON.stringify({ status, notes }) })
}
