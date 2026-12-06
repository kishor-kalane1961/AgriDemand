import { useI18n } from '../../i18n/locale'
import { FormError } from './PublicForm'

export function ResourceStatus({ error, retry, loading }: {
  error: Error | null
  retry: () => void
  loading: string
}) {
  const { t } = useI18n()
  return (
    <div className="ui-card space-y-3">
      {error ? (
        <>
          <FormError message={error.message} />
          <button type="button" onClick={retry} className="ui-button ui-button-secondary">{t("Retry")}</button>
        </>
      ) : <p role="status" className="flex items-center gap-3 text-slate-600"><span className="h-4 w-4 shrink-0 rounded-full border-2 border-emerald-200 border-t-emerald-700 motion-safe:animate-spin" aria-hidden="true" />{t(loading)}</p>}
    </div>
  )
}
