import { useCallback, useState, type FormEvent } from 'react'
import { Badge } from '../../components/common/Badge'
import { FormError, FormField, SubmitButton, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { dashboardPanel } from '../../components/shared/DashboardView'
import { useResource } from '../../hooks/useResource'
import { useSubmission } from '../../hooks/useSubmission'
import { useI18n } from '../../i18n/locale'
import { getSupportMessage, listSupportMessages, sendSupportReply, setSupportStatus, type ReplyDelivery, type SupportStatus } from '../../services/supportService'

const statusLabels: Record<SupportStatus, string> = { PENDING: 'Pending', RESOLVED: 'Resolved' }
const deliveryLabels: Record<ReplyDelivery, string> = { QUEUED: 'Email queued', SENT: 'Email sent', FAILED: 'Email delivery failed' }

export function SupportMessagesPage() {
  const { t, date, number } = useI18n()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<SupportStatus | ''>('')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const load = useCallback((signal: AbortSignal) => listSupportMessages(query, status, page, signal), [query, status, page])
  const resource = useResource(load)

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const requestedStatus = fields.get('status')
    setQuery(String(fields.get('query')).trim())
    setStatus(requestedStatus === 'PENDING' || requestedStatus === 'RESOLVED' ? requestedStatus : '')
    setPage(0)
    setSelected(null)
    resource.reload()
  }

  function move(next: number) {
    setPage(next)
    setSelected(null)
    resource.reload()
  }

  return <div className="space-y-5">
    <h1 className="text-2xl font-bold">{t('Support messages')}</h1>
    <form onSubmit={search} className={dashboardPanel + ' grid items-end gap-3 sm:grid-cols-[1fr_auto_auto]'}>
      <FormField type="search" label="Search support messages" name="query" maxLength={100} />
      <label className="space-y-1.5">
        <span className="ui-field-label block">{t('Status')}</span>
        <select name="status" className={fieldClass}>
          <option value="">{t('All statuses')}</option>
          <option value="PENDING">{t('Pending')}</option>
          <option value="RESOLVED">{t('Resolved')}</option>
        </select>
      </label>
      <button className="ui-button ui-button-primary" type="submit">{t('Search')}</button>
    </form>
    <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <section className={dashboardPanel + ' min-w-0'}>
        {!resource.data ? <ResourceStatus loading={t('Loading support messages…')} error={resource.error} retry={resource.reload} /> :
          resource.data.items.length === 0 ? <p className="text-slate-600">{t('No support messages match your search.')}</p> :
          <>
            <ul className="divide-y divide-slate-100">
              {resource.data.items.map(message => <li key={message.id}>
                <button type="button" aria-pressed={selected === message.id}
                  onClick={() => setSelected(message.id)}
                  className="w-full rounded-lg px-3 py-3 text-start hover:bg-emerald-50 aria-pressed:bg-emerald-50">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="break-all font-semibold">{message.subject}</span>
                    <Badge variant={message.status === 'PENDING' ? 'warning' : 'success'}>{t(statusLabels[message.status])}</Badge>
                  </span>
                  <span className="block break-all text-sm text-slate-600">{message.name}</span>
                  <time dateTime={message.createdAt} className="ui-caption text-slate-600">{date(message.createdAt)}</time>
                </button>
              </li>)}
            </ul>
            {resource.data.totalPages > 1 && <nav aria-label={t('Support message pages')} className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" className="ui-button ui-button-secondary" disabled={!page} onClick={() => move(page - 1)}>{t('Previous')}</button>
              <span className="text-sm">{t('Page {page} of {total}', { page: number(page + 1), total: number(resource.data.totalPages) })}</span>
              <button type="button" className="ui-button ui-button-secondary" disabled={page + 1 >= resource.data.totalPages} onClick={() => move(page + 1)}>{t('Next')}</button>
            </nav>}
          </>}
      </section>
      {selected !== null && <MessageDetail key={selected} id={selected} onStatusChange={resource.reload} />}
    </div>
  </div>
}

function MessageDetail({ id, onStatusChange }: { id: number; onStatusChange: () => void }) {
  const { t, date } = useI18n()
  const { pending, run } = useSubmission()
  const [error, setError] = useState('')
  const load = useCallback((signal: AbortSignal) => getSupportMessage(id, signal), [id])
  const resource = useResource(load)
  const detail = resource.data

  async function reply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const body = String(new FormData(form).get('body')).trim()
    if (!detail) return
    await run(async () => {
      setError('')
      try {
        if (!body) throw new Error('Enter a support reply.')
        const saved = await sendSupportReply(id, body)
        resource.replace({ ...detail, replies: [...detail.replies, saved] })
        form.reset()
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to save the support reply.')
      }
    })
  }

  function toggleStatus() {
    if (!detail) return
    void run(async () => {
      setError('')
      try {
        resource.replace(await setSupportStatus(id, detail.summary.status === 'PENDING' ? 'RESOLVED' : 'PENDING'))
        onStatusChange()
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Unable to update the support message.')
      }
    })
  }

  return <section className={dashboardPanel + ' min-w-0 space-y-4'}>
    {!detail ? <ResourceStatus loading={t('Loading support message…')} error={resource.error} retry={resource.reload} /> : <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="break-all text-lg font-bold">{detail.summary.subject}</h2>
        <Badge variant={detail.summary.status === 'PENDING' ? 'warning' : 'success'}>{t(statusLabels[detail.summary.status])}</Badge>
      </div>
      <p className="break-words text-sm text-slate-600">{detail.summary.name} · {detail.summary.email} · {t(detail.summary.role)}</p>
      <p className="text-sm text-slate-600">{date(detail.summary.createdAt)}</p>
      <p className="whitespace-pre-wrap break-words">{detail.message}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={pending} className="ui-button ui-button-secondary" onClick={toggleStatus}>
          {t(detail.summary.status === 'PENDING' ? 'Mark resolved' : 'Reopen message')}
        </button>
        <button type="button" disabled={pending} className="ui-button ui-button-secondary" onClick={resource.reload}>{t('Refresh')}</button>
        {detail.summary.statusUpdatedAt && <span className="text-sm text-slate-600">
          {t('Status updated {date}', { date: date(detail.summary.statusUpdatedAt) })}
        </span>}
      </div>
      <h3 className="border-t border-slate-100 pt-3 font-semibold">{t('Reply history')}</h3>
      {!detail.replies.length && <p className="text-sm text-slate-600">{t('No replies yet.')}</p>}
      <ul className="space-y-2">
        {detail.replies.map(entry => <li key={entry.id} className="rounded-xl bg-slate-50 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="break-all font-medium">{entry.authorEmail}</span>
            <Badge variant={entry.delivery === 'FAILED' ? 'danger' : entry.delivery === 'SENT' ? 'success' : 'default'}>
              {t(deliveryLabels[entry.delivery])}
            </Badge>
          </div>
          <time dateTime={entry.createdAt} className="ui-caption text-slate-600">{date(entry.createdAt)}</time>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm">{entry.body}</p>
        </li>)}
      </ul>
      <form onSubmit={reply} aria-busy={pending} className="space-y-3">
        <FormError message={error} />
        <label className="block space-y-1.5">
          <span className="ui-field-label block">{t('Support reply')}</span>
          <textarea name="body" maxLength={3000} required rows={4} className={fieldClass} />
        </label>
        <SubmitButton pending={pending} label="Send reply" pendingLabel="Saving…" />
      </form>
    </>}
  </section>
}
