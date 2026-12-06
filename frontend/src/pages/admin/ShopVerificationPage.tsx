import { useI18n } from '../../i18n/locale'
import { CheckCircle2, MapPin, ShieldCheck, XCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Modal } from '../../components/common/Modal'
import { FormError, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { VerificationBadge } from '../../components/common/VerificationBadge'
import { useResource } from '../../hooks/useResource'
import { getAdminShops, verifyShop, type AdminShop, type VerificationDecision } from '../../services/adminAccountService'

export function ShopVerificationPage() {
  const { t, number } = useI18n()
  const resource = useResource(getAdminShops)
  const [decision, setDecision] = useState<{ account: AdminShop; status: VerificationDecision } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const pending = resource.data?.filter(account => account.profile?.verificationStatus === 'PENDING') ?? []
  const approved = resource.data?.filter(account => account.profile?.verificationStatus === 'APPROVED') ?? []

  async function respond(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!decision || busy) return
    const notes = String(new FormData(event.currentTarget).get('notes') ?? '').trim()
    if (decision.status === 'REJECTED' && !notes) {
      setError('Enter a reason for rejection.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const updated = await verifyShop(decision.account.userId, decision.status, notes || undefined)
      resource.replace((resource.data ?? []).map(account => account.userId === updated.userId ? updated : account))
      setNotice(decision.status === 'APPROVED' ? 'Dealer approved.' : 'Application rejected.')
      setDecision(null)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to save the verification decision.')
    } finally {
      setBusy(false)
    }
  }

  function openDecision(account: AdminShop, status: VerificationDecision) {
    setError('')
    setNotice('')
    setDecision({ account, status })
  }

  return (
    <div className="space-y-6">
      <h1 className="flex items-start gap-2 text-2xl font-bold"><ShieldCheck size={24} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />{t("Agri Dealer License Verification Queue")}</h1>
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(notice)}</p>}
      {!resource.data ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading shop applications…")} /> : (
        <>
          <section className="space-y-4">
            <h2 className="font-bold">{t("Pending Applications (")}{number(pending.length)})</h2>
            {pending.length === 0 && <p className="rounded-3xl border border-slate-200 bg-white p-6 text-sm text-slate-600">{t("No pending applications.")}</p>}
            {pending.map(account => {
              const profile = account.profile
              if (!profile) return null
              return (
                <article key={account.userId} className="space-y-4 rounded-3xl border border-amber-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold">{profile.shopName}</h3>
                      <p className="mt-1 text-sm text-slate-600">{account.fullName}{account.mobileNumber ? ` · ${account.mobileNumber}` : ''}</p>
                    </div>
                    <VerificationBadge status={profile.verificationStatus} />
                  </div>
                  <dl className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
                    <div className="min-w-0"><dt className="text-xs text-slate-500">{t("Business email")}</dt><dd className="break-all">{account.email}</dd></div>
                    <div><dt className="text-xs text-slate-500">{t("Dealer license")}</dt><dd className="break-words font-semibold">{profile.dealerLicenseNumber}</dd></div>
                    <div><dt className="text-xs text-slate-500">GSTIN</dt><dd>{profile.gstin || t('Not specified')}</dd></div>
                    <div><dt className="text-xs text-slate-500">{t("Shop address")}</dt><dd>{[profile.shopAddress, profile.city, profile.district, profile.state].join(', ')}</dd></div>
                  </dl>
                  <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                    <button type="button" onClick={() => openDecision(account, 'REJECTED')} className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-800 hover:bg-rose-100"><XCircle size={16} />{t("Reject Application")}</button>
                    <button type="button" onClick={() => openDecision(account, 'APPROVED')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800"><CheckCircle2 size={16} />{t("Approve & Verify Dealer")}</button>
                  </div>
                </article>
              )
            })}
          </section>
          <section className="space-y-3">
            <h2 className="font-bold">{t("Verified Dealers (")}{number(approved.length)})</h2>
            {approved.length === 0 ? <p className="text-sm text-slate-600">{t("No verified dealers.")}</p> : (
              <ul className="divide-y divide-slate-100 rounded-3xl border border-slate-200 bg-white">
                {approved.map(account => account.profile && (
                  <li key={account.userId} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-bold">{account.profile.shopName}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin size={13} /> {account.profile.city}, {account.profile.district} · {account.profile.dealerLicenseNumber}</p>
                    </div>
                    <VerificationBadge status="APPROVED" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
      {decision && (
        <Modal title={decision.status === 'APPROVED' ? t("Approve Dealer") : t("Reject Application")} onClose={() => setDecision(null)} busy={busy}>
          <form onSubmit={respond} className="space-y-4">
            <p className="text-sm text-slate-700">{t("Confirm this decision for")}{' '}<strong>{decision.account.profile?.shopName}</strong>.</p>
            {decision.status === 'REJECTED' && (
              <label className="block space-y-1.5"><span className="block text-xs font-semibold text-slate-700">{t("Rejection reason")}</span>
                <textarea name="notes" className={fieldClass} required maxLength={500} rows={3} />
              </label>
            )}
            <FormError message={error} />
            <div className="flex justify-end gap-3">
              <button type="button" disabled={busy} onClick={() => setDecision(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">{t("Cancel")}</button>
              <button type="submit" disabled={busy} className={`rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-60 ${decision.status === 'APPROVED' ? 'bg-emerald-700' : 'bg-rose-700'}`}>
                {busy ? t("Saving…") : decision.status === 'APPROVED' ? t("Approve Dealer") : t("Confirm Rejection")}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
