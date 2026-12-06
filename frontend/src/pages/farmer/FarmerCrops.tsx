import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { Calendar, Layers, Pencil, Plus, Sprout, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { FormError, FormField, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { useResource } from '../../hooks/useResource'
import { addCrop, deleteCrop, getMyCrops, updateCrop, type Crop, type CropRequest } from '../../services/farmerCropService'

const seasons = ['Kharif', 'Rabi', 'Zaid'] satisfies Crop['season'][]
const stages = ['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Maturity', 'Harvesting'] satisfies Crop['stage'][]
const healthOptions = ['Excellent', 'Good', 'Attention Needed', 'Average', 'Poor'] satisfies Crop['health'][]

function CropSelect({ label, name, value, choices }: { label: string; name: string; value: string; choices: string[] }) {
  const { t } = useI18n()
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-semibold text-slate-700">{t(label)}</span>
      <select name={name} defaultValue={value} className={fieldClass} required>
        {choices.map(choice => <option key={choice} value={choice}>{t(choice)}</option>)}
      </select>
    </label>
  )
}

export default function FarmerCrops() {
  const { t, number, date } = useI18n()
  const resource = useResource(getMyCrops)
  const crops = resource.data
  const location = useLocation()
  const navigate = useNavigate()
  const adding = location.pathname.endsWith('/new')
  const [editing, setEditing] = useState<Crop | null>(null)
  const [deleting, setDeleting] = useState<Crop | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const routeNotice: string | undefined = location.state?.cropNotice

  function closeEditor() {
    setError('')
    if (adding) navigate('/farmer/crops', { replace: true })
    setEditing(null)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

    const values = new FormData(event.currentTarget)
    const read = (name: string) => String(values.get(name) ?? '').trim()
    const request: CropRequest = {
      name: read('name'), variety: read('variety'),
      season: read('season') as Crop['season'], stage: read('stage') as Crop['stage'],
      landArea: Number(read('landArea')), sowingDate: read('sowingDate'), expectedHarvest: read('expectedHarvest'),
      health: read('health') as Crop['health'],
    }
    if (!Number.isFinite(request.landArea) || request.landArea <= 0) {
      setError('Land under crop must be greater than zero.')
      return
    }
    if (request.expectedHarvest < request.sowingDate) {
      setError('Expected harvest date cannot be before planting date.')
      return
    }

    setBusy(true)
    setError('')
    try {
      const crop = editing ? await updateCrop(editing.id, request) : await addCrop(request)
      resource.replace(editing ? (crops ?? []).map(row => row.id === crop.id ? crop : row) : [crop, ...(crops ?? [])])
      if (adding) {
        setNotice('')
        navigate('/farmer/crops', { replace: true, state: { cropNotice: 'Crop added.' } })
      } else {
        setNotice('Crop updated.')
        closeEditor()
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to save the crop.')
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (busy || !deleting) return
    setBusy(true)
    setError('')
    try {
      await deleteCrop(deleting.id)
      resource.replace((crops ?? []).filter(crop => crop.id !== deleting.id))
      setDeleting(null)
      setNotice('Crop removed.')
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to remove the crop.')
    } finally {
      setBusy(false)
    }
  }

  const saveLabel = editing ? 'Save Changes' : 'Add Crop'

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t("My Farm Crops")}</h1>
        <Link to="/farmer/crops/new" className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
          <Plus size={16} aria-hidden="true" />{t("Add Crop")}{' '}</Link>
      </header>
      {(notice || routeNotice) && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(notice || routeNotice)}</p>}
      {crops === null ? (
        <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading your crops…")} />
      ) : crops.length === 0 ? (
        <div className="space-y-3 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <Sprout size={32} className="mx-auto text-emerald-700" aria-hidden="true" />
          <h2 className="font-semibold">{t("No registered crops")}</h2>
          <p className="text-sm text-slate-600">{t("Add your first crop to record its planting schedule and acreage.")}</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {crops.map(crop => (
            <article key={crop.id} className="flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Badge variant="info">{t(crop.season)}</Badge>
                  <h2 className="mt-2 text-lg font-bold">{domainText(crop.name, t)}</h2>
                  {crop.variety && <p className="text-xs text-slate-500">{crop.variety}</p>}
                </div>
                <Badge variant={crop.health === 'Excellent' || crop.health === 'Good' ? 'success' : 'warning'}>{t(crop.health)}</Badge>
              </div>
              <dl className="my-4 grid flex-1 grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                <div><dt className="flex items-center gap-1 text-slate-500"><Layers size={13} />{t("Stage")}</dt><dd className="mt-1 font-semibold">{t(crop.stage)}</dd></div>
                <div><dt className="text-slate-500">{t("Land under crop")}</dt><dd className="mt-1 font-semibold">{number(crop.landArea)}{' '}{t("acres")}</dd></div>
                <div><dt className="flex items-center gap-1 text-slate-500"><Calendar size={13} />{t("Planting date")}</dt><dd className="mt-1 font-semibold">{date(crop.sowingDate)}</dd></div>
                <div><dt className="text-slate-500">{t("Expected harvest")}</dt><dd className="mt-1 font-semibold">{date(crop.expectedHarvest)}</dd></div>
              </dl>
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                <button type="button" aria-label={t('Edit {name}', { name: domainText(crop.name, t) })} onClick={() => { setError(''); setEditing(crop) }}
                  className="rounded-lg p-2 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"><Pencil size={16} /></button>
                <button type="button" aria-label={t('Delete {name}', { name: domainText(crop.name, t) })} onClick={() => { setError(''); setDeleting(crop) }}
                  className="rounded-lg p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={16} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
      {(adding || editing) && crops !== null && (
        <Modal title={editing ? t("Edit Crop") : t("Add Crop")} busy={busy} onClose={closeEditor}>
          <FormError message={error} />
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label={t("Crop name")} name="name" defaultValue={editing?.name ?? ''} maxLength={100} required />
              <CropSelect label={t("Growing season")} name="season" value={editing?.season ?? 'Kharif'} choices={seasons} />
              <FormField label={t("Seed variety or hybrid brand")} name="variety" defaultValue={editing?.variety ?? ''} maxLength={150} />
              <FormField label={t("Land under crop (acres)")} name="landArea" type="number" min="0" step="any" defaultValue={editing?.landArea} required />
              <FormField label={t("Planting date")} name="sowingDate" type="date" defaultValue={editing?.sowingDate} required />
              <FormField label={t("Expected harvest date")} name="expectedHarvest" type="date" defaultValue={editing?.expectedHarvest} required />
              <CropSelect label={t("Crop stage")} name="stage" value={editing?.stage ?? 'Sowing'} choices={stages} />
              <CropSelect label={t("Crop health")} name="health" value={editing?.health ?? 'Good'} choices={healthOptions} />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" disabled={busy} onClick={closeEditor} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">{t("Cancel")}</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{busy ? t("Saving…") : saveLabel}</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title={t("Delete Crop")} busy={busy} onClose={() => setDeleting(null)}>
          <p className="text-sm text-slate-700">{t("Remove")}{' '}<strong>{deleting.name}</strong>{t("from your registered crops?")}</p>
          <FormError message={error} />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setDeleting(null)} disabled={busy} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">{t("Cancel")}</button>
            <button type="button" onClick={() => void remove()} disabled={busy} className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{busy ? t("Deleting…") : t("Delete Crop")}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
