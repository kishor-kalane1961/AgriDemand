import { Globe } from 'lucide-react'
import { useI18n, type Locale } from '../../i18n/locale'

export function LanguagePicker() {
  const { language, t, changeLanguage, preferenceError } = useI18n()
  const warning = t('Could not save the language to your account. Your choice is saved on this device.')
  return (
    <label className="ui-language-picker" title={preferenceError ? warning : t('Language')}>
      <Globe size={18} aria-hidden="true" />
      <select aria-label={t('Language')} value={language} onChange={event => changeLanguage(event.currentTarget.value as Locale)}>
        <option value="en" lang="en">English</option>
        <option value="mr" lang="mr">मराठी</option>
      </select>
      {preferenceError && <span role="status" className="ui-language-warning" aria-label={warning}>!</span>}
    </label>
  )
}
