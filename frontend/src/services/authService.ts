import type { AuthUser, LoginResponse } from '../types/auth'
import { apiRequest } from './api'

interface RegistrationIdentity {
  fullName: string
  email: string
  mobileNumber: string
  password: string
  confirmPassword: string
  district: string
  state: string
}

interface FarmerRegistrationRequest extends RegistrationIdentity {
  residentialAddress: string
  village: string
  landholdingAcres: number
  soilClassification?: string
}

interface ShopRegistrationRequest extends RegistrationIdentity {
  shopName: string
  shopAddress: string
  city: string
  dealerLicenseNumber: string
  gstin?: string
}

function publicPost<T>(endpoint: string, body: unknown) {
  return apiRequest<T>(endpoint, {
    authenticated: false,
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function login(email: string, password: string) {
  return publicPost<LoginResponse>('/api/auth/login', { email: email.trim(), password })
}

export function getSession(signal?: AbortSignal) {
  return apiRequest<AuthUser>('/api/auth/session', { signal })
}

export function registerFarmer(body: FarmerRegistrationRequest) {
  return publicPost<string>('/api/auth/farmer/register', body)
}

export function registerShop(body: ShopRegistrationRequest) {
  return publicPost<string>('/api/auth/shop/register', body)
}
