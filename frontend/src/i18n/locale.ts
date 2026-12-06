import { createContext, useContext } from 'react'
import type { FarmerPreferences } from '../services/preferencesService'

export type Locale = 'en' | 'mr'
type Values = Record<string, string | number>
export type Translation = (key: string | undefined, values?: Values) => string

export interface LocaleContextValue {
  language: Locale
  locale: 'en-IN' | 'mr-IN'
  t: Translation
  number: (value: number) => string
  money: (value: number) => string
  date: (value: string) => string
  changeLanguage: (language: Locale) => void
  saveFarmerAlerts: (alerts: Omit<FarmerPreferences, 'language'>) => Promise<FarmerPreferences>
  preferenceError: boolean
}

export const LocaleContext = createContext<LocaleContextValue | null>(null)

export function useI18n() {
  const context = useContext(LocaleContext)
  if (!context) throw new Error('Locale provider is missing')
  return context
}
