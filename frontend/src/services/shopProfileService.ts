import { apiRequest } from './api'

export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface ShopProfile {
  userId: number
  fullName: string
  email: string
  mobileNumber: string | null
  shopName: string
  shopAddress: string
  city: string
  district: string
  state: string
  dealerLicenseNumber: string
  gstin: string | null
  verificationStatus: VerificationStatus
  verificationNotes: string | null
}

export type ShopProfileUpdate = Omit<ShopProfile, 'userId' | 'email' | 'verificationStatus' | 'verificationNotes'>

export function getShopProfile(signal?: AbortSignal) {
  return apiRequest<ShopProfile>('/api/shop/me', { signal })
}

export function updateShopProfile(profile: ShopProfileUpdate) {
  return apiRequest<ShopProfile>('/api/shop/me', { method: 'PUT', body: JSON.stringify(profile) })
}
