import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'
import { getFarmerPreferences, saveFarmerPreferences, type FarmerPreferences } from '../services/preferencesService'
import { LocaleContext, type Locale, type LocaleContextValue, type Translation } from './locale'
import messages from './mr.json'

const storageKey = 'agridemand.locale'
const title = 'AgriDemand — Farm and Shop Management'
const description = 'AgriDemand connects farmers and agricultural shops through crop records, inventory, enquiries, and orders.'
const byKey: Record<string, string> = messages
let byCase: Map<string, string> | undefined

function translateMarathi(key: string): string {
  if (Object.hasOwn(byKey, key)) return byKey[key]
  if (!key) return key
  const size = key.match(/^size must be between (\d+) and (\d+)$/)
  if (size) return byKey['size must be between {min} and {max}'].replace('{min}', size[1]).replace('{max}', size[2])
  const error = key.match(/^The request failed \(HTTP (\d+)\)\.$/)
  if (error) return byKey['The request failed (HTTP {status}).'].replace('{status}', error[1])
  byCase ??= new Map(Object.entries(byKey).map(([label, value]) => [label.toLowerCase(), value]))
  return byCase.get(key.toLowerCase()) ?? key
}

function makeTranslator(language: Locale): Translation {
  return (input, values) => {
    const key = input ?? ''
    const text = language === 'mr' ? translateMarathi(key) : key
    return values ? text.replace(/\{(\w+)\}/g, (match: string, name: string) => String(values[name] ?? match)) : text
  }
}

function read(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}

function put(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* Storage can be unavailable in private browsing. */ }
}

function remove(key: string) {
  try { localStorage.removeItem(key) } catch { /* Preference remains usable in this tab. */ }
}

const selected = (value: unknown): Locale => value === 'mr' ? 'mr' : 'en'
const serverValue = (language: Locale): FarmerPreferences['language'] => language === 'mr' ? 'MARATHI' : 'ENGLISH'
const preferred = (preferences: FarmerPreferences): Locale => preferences.language === 'MARATHI' ? 'mr' : 'en'

export function LocaleProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const farmerId = user?.role === 'FARMER' ? user.userId : undefined
  const [language, setLanguage] = useState<Locale>(() => selected(read(storageKey)))
  const [failedFarmer, setFailedFarmer] = useState<number>()
  const preferenceError = failedFarmer !== undefined && failedFarmer === farmerId
  if (failedFarmer !== undefined && failedFarmer !== farmerId) setFailedFarmer(undefined)
  const current = useRef(language)
  const account = useRef(farmerId)
  const revision = useRef(0)
  const guestChoice = useRef<Locale | null>(null)
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const show = useCallback((value: Locale) => {
    current.current = value
    setLanguage(value)
    put(storageKey, value)
  }, [])

  const persist = useCallback((id: number, alerts?: Omit<FarmerPreferences, 'language'>, requested?: Locale) => {
    const next = queue.current.then(async () => {
      if (account.current !== id) throw new Error('Your session has ended. Please sign in again.')
      const settings = alerts ?? await getFarmerPreferences()
      if (account.current !== id) throw new Error('Your session has ended. Please sign in again.')
      const chosen = requested ?? current.current
      const saved = await saveFarmerPreferences({ ...settings, language: serverValue(chosen) })
      const key = storageKey + '.pending.' + id
      if (read(key) === chosen && account.current === id) remove(key)
      return saved
    })
    queue.current = next.catch(() => {})
    return next
  }, [])

  useEffect(() => {
    account.current = farmerId
    if (farmerId === undefined) return
    const signal = new AbortController()
    const started = revision.current
    const key = storageKey + '.pending.' + farmerId
    const pending = read(key)
    const choice = pending === 'mr' || pending === 'en' ? pending : guestChoice.current
    guestChoice.current = null
    if (choice) {
      show(choice)
      put(key, choice)
      void persist(farmerId, undefined, choice).catch(() => {
        if (!signal.signal.aborted) setFailedFarmer(farmerId)
      })
    } else {
      void getFarmerPreferences(signal.signal).then(settings => {
        if (!signal.signal.aborted && revision.current === started) show(preferred(settings))
      }).catch(() => {})
    }
    return () => signal.abort()
  }, [farmerId, persist, show])

  const signedIn = user !== null
  const changeLanguage = useCallback((value: Locale) => {
    if (current.current === value) return
    revision.current++
    show(value)
    setFailedFarmer(undefined)
    if (farmerId === undefined) {
      if (!signedIn) guestChoice.current = value
      return
    }
    put(storageKey + '.pending.' + farmerId, value)
    const requestedRevision = revision.current
    void persist(farmerId, undefined, value).catch(() => {
      if (account.current === farmerId && revision.current === requestedRevision) setFailedFarmer(farmerId)
    })
  }, [farmerId, persist, show, signedIn])

  const t = useMemo(() => makeTranslator(language), [language])
  const locale = language === 'mr' ? 'mr-IN' : 'en-IN'
  const formats = useMemo(() => {
    const decimal = new Intl.NumberFormat(locale)
    const rupees = new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR' })
    const calendar = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
    const clock = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
    return {
      number: decimal.format,
      money: rupees.format,
      date(value: string) {
        const day = /^\d{4}-\d{2}-\d{2}$/.test(value)
        const date = new Date(day ? value + 'T00:00:00' : value)
        return Number.isNaN(date.getTime()) ? value : (day ? calendar : clock).format(date)
      },
    }
  }, [locale])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t(title)
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(description))
    if (language !== 'mr') return
    const changed = new Set<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>()
    const clear = (event: Event) => {
      const control = event.target as HTMLInputElement
      if (changed.delete(control)) control.setCustomValidity('')
    }
    function localizeValidation(event: Event) {
      const control = event.target
      if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement)) return
      const { validity } = control
      if (validity.customError) return
      const key = validity.valueMissing ? 'Complete this field.'
        : validity.typeMismatch && control instanceof HTMLInputElement && control.type === 'email' ? 'Enter a valid email address.'
        : validity.typeMismatch && control instanceof HTMLInputElement && control.type === 'url' ? 'Enter a valid URL.'
        : validity.tooShort && 'minLength' in control ? 'Enter at least {min} characters.'
        : validity.tooLong && 'maxLength' in control ? 'Enter no more than {max} characters.'
        : validity.rangeUnderflow ? 'Enter a value of at least {min}.'
        : validity.rangeOverflow ? 'Enter a value of at most {max}.' : 'Enter a valid value.'
      const minimum = 'min' in control && control.min ? control.min : 'minLength' in control ? control.minLength : ''
      const maximum = 'max' in control && control.max ? control.max : 'maxLength' in control ? control.maxLength : ''
      control.setCustomValidity(t(key, { min: minimum, max: maximum }))
      changed.add(control)
    }
    document.addEventListener('invalid', localizeValidation, true)
    document.addEventListener('input', clear, true)
    document.addEventListener('change', clear, true)
    return () => {
      document.removeEventListener('invalid', localizeValidation, true)
      document.removeEventListener('input', clear, true)
      document.removeEventListener('change', clear, true)
      changed.forEach(control => control.setCustomValidity(''))
    }
  }, [language, t])

  const value = useMemo<LocaleContextValue>(() => ({
    language, locale, t, ...formats, changeLanguage, preferenceError,
    saveFarmerAlerts: alerts => farmerId !== undefined
      ? persist(farmerId, alerts)
      : Promise.reject(new Error('Your session has ended. Please sign in again.')),
  }), [language, locale, t, formats, changeLanguage, preferenceError, farmerId, persist])
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
