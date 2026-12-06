import { notificationText } from '../../i18n/notifications'
import { useI18n } from '../../i18n/locale'
import { AlertTriangle, Bell, Clock, MessageSquare, Package, ShieldCheck } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FormError } from '../common/PublicForm'
import { ResourceStatus } from '../common/ResourceStatus'
import { dashboardPanel } from '../shared/DashboardView'
import { transactionSecondary } from '../shared/TransactionView'
import { useResource } from '../../hooks/useResource'
import { getNotifications, markNotificationRead, type Inbox, type NotificationScope, type PortalNotification } from '../../services/notificationService'

interface InboxState {
  scope: NotificationScope
  data: Inbox | null
  error: Error | null
  actionError: string
  busy: boolean
  refresh: () => void
  read: (item: PortalNotification) => Promise<boolean>
  older: () => Promise<void>
}
const NotificationContext = createContext<InboxState | null>(null)

export function NotificationProvider({ scope, children }: { scope: NotificationScope; children: ReactNode }) {
  const location = useLocation()
  const onInboxPage = location.pathname === '/' + scope + '/notifications'
  const wasOnInboxPage = useRef(onInboxPage)
  const load = useCallback((signal: AbortSignal) => getNotifications(scope, signal), [scope])
  const resource = useResource(load)
  const { reload } = resource
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const locked = useRef(false)

  useEffect(() => {
    if (onInboxPage && !wasOnInboxPage.current) reload()
    wasOnInboxPage.current = onInboxPage
  }, [onInboxPage, reload])

  async function read(item: PortalNotification) {
    if (item.readAt) return true
    if (locked.current || !resource.data) return false
    const data = resource.data
    locked.current = true
    setBusy(true)
    setActionError('')
    try {
      await markNotificationRead(scope, item.id)
      resource.replace({
        ...data, unread: Math.max(0, data.unread - 1),
        items: data.items.map(row => row.id === item.id ? { ...row, readAt: new Date().toISOString() } : row),
      })
      return true
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to mark the notification as read.')
      return false
    } finally {
      setBusy(false)
      locked.current = false
    }
  }

  async function older() {
    const data = resource.data
    if (locked.current || !data?.nextBefore) return
    locked.current = true
    setBusy(true)
    setActionError('')
    try {
      const next = await getNotifications(scope, undefined, data.nextBefore)
      resource.replace({ ...next, items: [...data.items, ...next.items] })
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to load earlier notifications.')
    } finally {
      setBusy(false)
      locked.current = false
    }
  }

  return <NotificationContext.Provider value={{ scope, data: resource.data, error: resource.error,
    busy, actionError, refresh: resource.reload, read, older }}>{children}</NotificationContext.Provider>
}

function useInbox() {
  return useContext(NotificationContext)
}

export function NotificationBell() {
  const { number, t } = useI18n()
  const inbox = useInbox()
  const [open, setOpen] = useState(false)
  if (!inbox) return null
  const unread = inbox.data?.unread ?? 0

  return (
    <div className="relative" onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>
      <button type="button" className="ui-icon-button" aria-label={t("Notifications")} aria-expanded={open}
        onClick={() => { if (!open && !inbox.busy) inbox.refresh(); setOpen(!open) }}>
        <Bell size={21} aria-hidden="true" />
        {unread > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white">{number(unread)}</span>}
      </button>
      {open && (
        <section aria-label={t("Recent Notifications")} className="ui-card ui-notification-popover">
          <header className="mb-2 flex items-center justify-between gap-2"><h2 className="font-bold">{t("Notifications")}</h2><button type="button" className="ui-button ui-button-secondary" onClick={() => setOpen(false)}>{t("Close")}</button></header>
          <NotificationList inbox={inbox} compact onOpen={() => setOpen(false)} />
          <Link to={'/' + inbox.scope + '/notifications'} onClick={() => setOpen(false)} className="ui-button ui-button-secondary mt-3 w-full">{t("View all notifications")}</Link>
        </section>
      )}
    </div>
  )
}

export function NotificationsPage() {
  const { number, t } = useI18n()
  const inbox = useInbox()
  if (!inbox) return null
  return <div className="mx-auto max-w-3xl space-y-4">
    <h1 className="text-2xl font-bold">{inbox.scope === 'farmer' ? t("Farmer Notifications") : t("Shop Notifications")}</h1>
    <section className={dashboardPanel}>
      {inbox.data && <p className="mb-2 text-sm font-semibold text-slate-600">{t('{count} unread', { count: number(inbox.data.unread) })}</p>}
      <NotificationList inbox={inbox} />
      {inbox.data?.nextBefore && <button type="button" disabled={inbox.busy} onClick={() => void inbox.older()} className={transactionSecondary + ' mt-3'}>{t("Earlier Notifications")}</button>}
    </section>
  </div>
}

const icons = { ORDER_RECEIVED: Package, ORDER_STATUS: Package, ENQUIRY_RECEIVED: MessageSquare, SHOP_VERIFICATION: ShieldCheck, LOW_STOCK: AlertTriangle, EXPIRY: Clock }

function NotificationList({ inbox, compact = false, onOpen }: { inbox: InboxState; compact?: boolean; onOpen?: () => void }) {
  const formats = useI18n()
  const { t, date } = formats
  const navigate = useNavigate()
  if (!inbox.data) return <ResourceStatus error={inbox.error} retry={inbox.refresh} loading={t("Loading notifications…")} />
  if (inbox.data.items.length === 0) return <p className="py-3 text-sm text-slate-600">{t("No notifications yet.")}</p>

  const items = compact ? inbox.data.items.slice(0, 4) : inbox.data.items
  return <div>
    <FormError message={inbox.actionError} />
    <ul className="divide-y divide-slate-100">
      {items.map(item => {
        const Icon = icons[item.type]
        const copy = notificationText(item, formats)
        return <li key={item.id} className={'flex items-start gap-2.5 rounded-xl px-2 py-3 text-sm ' + (!item.readAt ? 'bg-emerald-50' : '')}>
          <span className="ui-stat-icon shrink-0"><Icon size={18} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <Link className="break-words font-bold text-slate-900 hover:underline" to={item.destination} onClick={async event => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
              event.preventDefault()
              if (await inbox.read(item)) { onOpen?.(); navigate(item.destination) }
            }}>{copy.title}</Link>
            <p className="ui-caption mt-1 break-words text-slate-600">{copy.message}</p>
            <time className="ui-caption mt-1 block text-slate-500" dateTime={item.createdAt}>{date(item.createdAt)}</time>
            {!compact && !item.readAt && <button type="button" disabled={inbox.busy} className="mt-1 inline-flex items-center text-[15px] font-semibold text-emerald-800 hover:underline disabled:opacity-50"
              onClick={() => void inbox.read(item)}>{t("Mark as read")}</button>}
          </div>
        </li>
      })}
    </ul>
  </div>
}
