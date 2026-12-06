import { useI18n } from '../../i18n/locale'
import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

export function Modal({ title, onClose, children, busy = false }: {
  title: string
  onClose: () => void
  children: ReactNode
  busy?: boolean
}) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      aria-busy={busy}
      onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget && !busy) onClose() }}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-y-auto ui-dialog p-0 backdrop:bg-slate-900/50"
    >
      <section className="max-h-[85dvh] overflow-y-auto">
        <header className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <h2 id={titleId} className="ui-dialog-title">{title}</h2>
          <button type="button" aria-label={t("Close dialog")} disabled={busy} onClick={onClose} className="ui-icon-button shrink-0">
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className="space-y-4 p-5 sm:p-6">{children}</div>
      </section>
    </dialog>
  )
}
