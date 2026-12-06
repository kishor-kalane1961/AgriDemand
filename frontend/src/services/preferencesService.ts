import { apiRequest } from './api'

export type Language = 'ENGLISH' | 'MARATHI'

export interface FarmerPreferences {
  smsAlerts: boolean
  whatsappAlerts: boolean
  language: Language
}

export interface ShopPreferences {
  autoReorderAlert: boolean
  whatsappEnquiry: boolean
  gstAutoPrint: boolean
}

export async function getFarmerPreferences(signal?: AbortSignal): Promise<FarmerPreferences> {
  const settings = await apiRequest<FarmerPreferences>('/api/farmer/settings', { signal })
  return { ...settings, language: settings.language === 'MARATHI' ? 'MARATHI' : 'ENGLISH' }
}
export const getShopPreferences = (signal?: AbortSignal) => apiRequest<ShopPreferences>('/api/shop/settings', { signal })
export const saveFarmerPreferences = (body: FarmerPreferences) => apiRequest<FarmerPreferences>('/api/farmer/settings', { method: 'PUT', body: JSON.stringify(body) })
export const saveShopPreferences = (body: ShopPreferences) => apiRequest<ShopPreferences>('/api/shop/settings', { method: 'PUT', body: JSON.stringify(body) })
