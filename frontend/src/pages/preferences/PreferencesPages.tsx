import { LanguagePicker } from '../../components/common/LanguagePicker'
import { useI18n } from '../../i18n/locale'
import { Bell, Globe } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { FormError } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { dashboardPanel } from '../../components/shared/DashboardView'
import { transactionButton } from '../../components/shared/TransactionView'
import { useResource } from '../../hooks/useResource'
import { getFarmerPreferences, getShopPreferences, saveShopPreferences } from '../../services/preferencesService'
import { ChangePasswordPanel } from './ChangePasswordPanel'

export function FarmerSettingsPage() {
  const { t, saveFarmerAlerts } = useI18n()
  const resource = useResource(getFarmerPreferences)
  const settings = resource.data
  return <div className="mx-auto max-w-3xl space-y-5">
    <h1 className="text-2xl font-bold">{t("Farmer Settings")}</h1>
    {!settings ? <ResourceStatus loading={t("Loading preferences…")} error={resource.error} retry={resource.reload} /> : (
      <SettingsForm label={t("Save Preferences")} onSave={async fields => resource.replace(await saveFarmerAlerts({
        smsAlerts: fields.has('smsAlerts'), whatsappAlerts: fields.has('whatsappAlerts'),
      }))}>
        <h2 className="flex items-center gap-2 font-bold"><Bell size={17} />{t("Notification Preferences")}</h2>
        <Toggle name="whatsappAlerts" label={t("WhatsApp Crop Advisories & Order Updates")} active={settings.whatsappAlerts} note={t("Preference only. WhatsApp delivery is unavailable.")} />
        <Toggle name="smsAlerts" label={t("SMS Alerts for Shop Quotes")} active={settings.smsAlerts} note={t("Preference only. SMS delivery is unavailable.")} />
        <div className="space-y-2 border-t border-slate-100 pt-4">
          <span className="flex items-center gap-2 font-bold"><Globe size={17} />{t("Preferred Language")}</span>
          <LanguagePicker />
        </div>
      </SettingsForm>
    )}
    <ChangePasswordPanel />
  </div>
}

export function ShopSettingsPage() {
  const { t } = useI18n()
  const resource = useResource(getShopPreferences)
  const settings = resource.data
  return <div className="mx-auto max-w-3xl space-y-5">
    <h1 className="text-2xl font-bold">{t("Shop Operating Settings")}</h1>
    <LanguagePicker />
    {!settings ? <ResourceStatus loading={t("Loading settings…")} error={resource.error} retry={resource.reload} /> : (
      <SettingsForm label={t("Save Configuration")} onSave={async fields => resource.replace(await saveShopPreferences({
        autoReorderAlert: fields.has('autoReorderAlert'), whatsappEnquiry: fields.has('whatsappEnquiry'), gstAutoPrint: fields.has('gstAutoPrint'),
      }))}>
        <h2 className="flex items-center gap-2 font-bold"><Bell size={17} />{t("Demand and Order Alerts")}</h2>
        <Toggle name="autoReorderAlert" label={t("Proactive High Demand Warnings")} active={settings.autoReorderAlert} note={t("Saved for when demand warnings become available.")} />
        <Toggle name="whatsappEnquiry" label={t("Instant WhatsApp Alerts for Farmer Enquiries")} active={settings.whatsappEnquiry} note={t("Preference only. WhatsApp delivery is unavailable.")} />
        <Toggle name="gstAutoPrint" label={t("Automatic GST Invoice Generation")} active={settings.gstAutoPrint} note={t("GST invoice generation requires verified tax information.")} />
      </SettingsForm>
    )}
    <ChangePasswordPanel />
  </div>
}

function SettingsForm({ label, children, onSave }: { label: string; children: ReactNode; onSave: (fields: FormData) => Promise<void> }) {
  const { t } = useI18n()
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState({ saved: false, error: '' })
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    setPending(true)
    setFeedback({ saved: false, error: '' })
    try {
      await onSave(fields)
      setFeedback({ saved: true, error: '' })
    } catch (error) {
      setFeedback({ saved: false, error: error instanceof Error ? error.message : 'Unable to save preferences.' })
    } finally {
      setPending(false)
    }
  }

  return <form className={dashboardPanel} onSubmit={submit} onChange={() => setFeedback({ saved: false, error: '' })}>
    <fieldset disabled={pending} className="space-y-4">
      {children}
      <FormError message={feedback.error} />
      {feedback.saved && <p role="status" className="text-sm font-semibold text-emerald-800">{t("Preferences saved.")}</p>}
      <div className="flex justify-end">
        <button className={transactionButton} type="submit">{pending ? t("Saving…") : label}</button>
      </div>
    </fieldset>
  </form>
}

function Toggle({ name, label, active, note }: { name: string; label: string; active: boolean; note: string }) {
  const { t } = useI18n()
  return <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl bg-slate-50 p-3">
    <span><span className="block text-sm font-semibold">{t(label)}</span><span className="block text-xs text-slate-600">{t(note)}</span></span>
    <input type="checkbox" name={name} defaultChecked={active} className="h-4 w-4 shrink-0 accent-emerald-700" />
  </label>
}
