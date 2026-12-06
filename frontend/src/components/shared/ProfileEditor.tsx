import { useI18n } from '../../i18n/locale'
import { Edit3, MapPin, Save } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useResource } from '../../hooks/useResource'
import { FormError } from '../common/PublicForm'
import { ResourceStatus } from '../common/ResourceStatus'

export function ProfileEditor<T>({ label, load, save, header, fields, shop = false }: {
  label: string
  load: (signal: AbortSignal) => Promise<T>
  save: (fields: FormData) => Promise<T>
  header: (profile: T) => { name: string; avatar: ReactNode; badge: ReactNode; location: string; notice?: string | null }
  fields: (profile: T) => ReactNode
  shop?: boolean
}) {
  const { t } = useI18n()
  const resource = useResource(load)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const profile = resource.data

  if (!profile) {
    return <ResourceStatus error={resource.error} retry={resource.reload} loading={`Loading ${label.toLowerCase()}…`} />
  }
  const { name, avatar, badge, location, notice } = header(profile)
  const primary = shop ? 'bg-amber-800 hover:bg-amber-900' : 'bg-emerald-700 hover:bg-emerald-800'

  function toggleEdit() {
    setError('')
    setSaved(false)
    setEditing(value => !value)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing || saving) return
    const values = new FormData(event.currentTarget)
    setError('')
    setSaving(true)
    try {
      resource.replace(await save(values))
      setEditing(false)
      setSaved(true)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to save the profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 ui-card">
        <div className="flex min-w-0 items-center gap-4">
          <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold
            ${shop ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`} aria-hidden="true">{avatar}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-bold sm:text-2xl">{name}</h1>
              {badge}
            </div>
            <p className="ui-caption mt-1 flex items-center gap-1.5 text-slate-500"><MapPin size={14} aria-hidden="true" /> {location}</p>
          </div>
        </div>
        <button type="button" onClick={toggleEdit} disabled={saving}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold
            ${editing ? 'bg-slate-100 text-slate-700' : `${primary} text-white`}`}>
          {!editing && <Edit3 size={16} aria-hidden="true" />}
          {editing ? t("Cancel Edit") : t("Edit Profile")}
        </button>
      </header>
      {notice && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{t(notice)}</p>}
      {saved && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t("Profile saved.")}</p>}
      <FormError message={error} />
      <form key={editing ? 'edit' : 'view'} onSubmit={submit} aria-busy={saving} className="space-y-6">
        <fieldset disabled={!editing || saving} className="min-w-0 space-y-6">{fields(profile)}</fieldset>
        {editing && (
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" disabled={saving} onClick={toggleEdit} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold">{t("Cancel")}</button>
            <button type="submit" disabled={saving} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60 ${primary}`}>
              <Save size={16} aria-hidden="true" /> {saving ? t("Saving…") : t("Save Changes")}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}

export function ProfileSection({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  const { t } = useI18n()
  return (
    <section className="space-y-4 ui-card">
      <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 ui-panel-title">{icon}{t(title)}</h2>
      {children}
    </section>
  )
}
