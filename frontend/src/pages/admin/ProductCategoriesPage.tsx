import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { FolderKanban, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { FormError, FormField } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { useResource } from '../../hooks/useResource'
import { addCategory, deleteCategory, getCategories, type Category } from '../../services/catalogService'

const load = (signal: AbortSignal) => getCategories('admin', signal)

export function ProductCategoriesPage() {
  const { t, number } = useI18n()
  const resource = useResource(load)
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<Category | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function close() { setAdding(false); setDeleting(null); setError('') }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const current = resource.data
    if (!current || busy) return
    const name = String(new FormData(event.currentTarget).get('name') ?? '').trim()
    setError('')
    setBusy(true)
    try {
      const category = await addCategory(name)
      resource.replace([...current, category].sort((a, b) => a.name.localeCompare(b.name)))
      setNotice('Category added.')
      close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to add the category.')
    } finally { setBusy(false) }
  }

  async function remove() {
    const current = resource.data
    if (!current || !deleting || busy) return
    setError('')
    setBusy(true)
    try {
      await deleteCategory(deleting.id)
      resource.replace(current.filter(category => category.id !== deleting.id))
      setNotice('Category deleted.')
      close()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to delete the category.')
    } finally { setBusy(false) }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("Product Categories")}</h1>
        <button type="button" disabled={!resource.data} onClick={() => setAdding(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
          <Plus size={16} />{t("Add Category")}{' '}</button>
      </header>
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(notice)}</p>}
      {resource.data ? (
        resource.data.length ? (
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {resource.data.map(category => (
              <article key={category.id} className="space-y-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <FolderKanban size={22} className="text-emerald-700" aria-hidden="true" />
                <h2 className="text-lg font-bold">{domainText(category.name, t)}</h2>
                <div className="flex items-center justify-between gap-3">
                  <Badge variant="info">{t(category.productCount === 1 ? '{count} product' : '{count} products', { count: number(category.productCount) })}</Badge>
                  <button type="button" onClick={() => setDeleting(category)} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800">{t("Delete")}</button>
                </div>
              </article>
            ))}
          </section>
        ) : <p className="rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{t("Add a category to organize the product catalog.")}</p>
      ) : <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading categories…")} />}
      {adding && (
        <Modal title={t("Add Category")} onClose={close} busy={busy}>
          <FormError message={error} />
          <form onSubmit={save} className="space-y-4">
            <FormField label={t("Category name")} name="name" maxLength={100} required />
            <div className="flex justify-end gap-2">
              <button type="button" disabled={busy} onClick={close} className="rounded-lg border px-4 py-2 text-sm">{t("Cancel")}</button>
              <button type="submit" disabled={busy} className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white">{t("Add Category")}</button>
            </div>
          </form>
        </Modal>
      )}
      {deleting && (
        <Modal title={t("Delete Category")} onClose={close} busy={busy}>
          <p className="text-sm">{t("Delete")}{' '}<strong>{deleting.name}</strong>?</p>
          <FormError message={error} />
          <div className="flex justify-end gap-2">
            <button type="button" disabled={busy} onClick={close} className="rounded-lg border px-4 py-2 text-sm">{t("Cancel")}</button>
            <button type="button" disabled={busy} onClick={() => void remove()} className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-bold text-white">{t("Delete Category")}</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
