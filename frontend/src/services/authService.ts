import type { AuthUser, LoginResponse } from '../types/auth'
import type { Locale } from '../i18n/locale'
import { apiRequest } from './api'

interface RegistrationIdentity {
  fullName: string
  email: string
  mobileNumber: string
  password: string
  confirmPassword: string
  district: string
  state: string
  language?: Locale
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

interface NewPassword {
  password: string
  confirmPassword: string
  language: Locale
}

export const passwordStrengthMessage = 'Use at least 10 characters, including uppercase and lowercase letters, a number, and a symbol. Maximum 72 UTF-8 bytes.'

export function validateNewPassword(password: string, confirmation: string) {
  if (password !== confirmation) throw new Error('Passwords do not match.')
  if ([...password].length < 10 || new TextEncoder().encode(password).length > 72
      || !/\p{Uppercase}/u.test(password) || !/\p{Lowercase}/u.test(password)
      || !/\p{Nd}/u.test(password) || !/[^\p{L}\p{Nd}\p{White_Space}\p{Cc}]/u.test(password)) {
    throw new Error(passwordStrengthMessage)
  }
}

export function requestPasswordCode(email: string, language: Locale, resend: boolean) {
  return publicPost<void>(resend ? '/api/auth/resend-otp' : '/api/auth/forgot-password', { email, language })
}

export function verifyPasswordCode(email: string, otp: string) {
  return publicPost<{ resetToken: string }>('/api/auth/verify-otp', { email, otp })
}

export function resetPassword(body: NewPassword & { email: string; resetToken: string }) {
  return publicPost<void>('/api/auth/reset-password', body)
}

export function changePassword(body: NewPassword & { currentPassword: string }) {
  return apiRequest<void>('/api/auth/change-password', { method: 'POST', body: JSON.stringify(body) })
}
