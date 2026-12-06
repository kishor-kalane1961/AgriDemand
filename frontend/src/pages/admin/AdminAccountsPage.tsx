import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { Eye, MapPin, Search, ShieldCheck, Store, Users } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { Modal } from '../../components/common/Modal'
import { FormError, fieldClass } from '../../components/common/PublicForm'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { VerificationBadge } from '../../components/common/VerificationBadge'
import { useResource } from '../../hooks/useResource'
import {
  getAdminAccount, getAdminFarmers, getAdminShops, setAccountStatus,
  type AccountDirectory, type AdminAccount,
} from '../../services/adminAccountService'

function locationOf(account: AdminAccount) {
  const profile = account.profile
  if (!profile) return 'Profile unavailable'
  return ['village' in profile ? profile.village : profile.city, profile.district, profile.state].join(', ')
}

function displayName(account: AdminAccount) {
  return account.profile && 'shopName' in account.profile ? account.profile.shopName : account.fullName
}

function AccountDetails({ directory, userId, close }: { directory: AccountDirectory; userId: number; close: () => void }) {
  const { t, number } = useI18n()
  const load = useCallback((signal: AbortSignal) => getAdminAccount(directory, userId, signal), [directory, userId])
  const resource = useResource(load)
  const account = resource.data
  const profile = account?.profile

  return (
    <Modal title={account ? displayName(account) : t("Account Details")} onClose={close}>
      {!account ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading account details…")} /> : (
        <>
          <div className="flex flex-wrap gap-2">
            <Badge variant={account.enabled ? 'success' : 'default'}>{account.enabled ? t("Active") : t("Inactive")}</Badge>
            {profile && 'verificationStatus' in profile && <VerificationBadge status={profile.verificationStatus} />}
          </div>
          <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div><dt className="text-xs text-slate-500">{t("Account holder")}</dt><dd className="break-words font-semibold">{account.fullName}</dd></div>
            <div><dt className="text-xs text-slate-500">{t("Registered email")}</dt><dd className="break-words font-semibold">{account.email}</dd></div>
            <div><dt className="text-xs text-slate-500">{t("Mobile number")}</dt><dd>{account.mobileNumber || t('Not specified')}</dd></div>
            <div><dt className="text-xs text-slate-500">{t("Location")}</dt><dd>{locationOf(account)}</dd></div>
            {profile && 'landholdingAcres' in profile && (
              <>
                <div><dt className="text-xs text-slate-500">{t("Landholding")}</dt><dd>{number(profile.landholdingAcres)}{' '}{t("acres")}</dd></div>
                <div><dt className="text-xs text-slate-500">{t("Soil type")}</dt><dd>{t(profile.soilClassification || 'Not specified')}</dd></div>
                <div><dt className="text-xs text-slate-500">{t("Irrigation setup")}</dt><dd>{t(profile.irrigationType || 'Not specified')}</dd></div>
                <div><dt className="text-xs text-slate-500">{t("Residential address")}</dt><dd>{profile.residentialAddress}</dd></div>
              </>
            )}
            {profile && 'shopName' in profile && (
              <>
                <div><dt className="text-xs text-slate-500">{t("Dealer license")}</dt><dd className="break-words">{profile.dealerLicenseNumber}</dd></div>
                <div><dt className="text-xs text-slate-500">GSTIN</dt><dd>{profile.gstin || t('Not specified')}</dd></div>
                <div><dt className="text-xs text-slate-500">{t("Shop address")}</dt><dd>{profile.shopAddress}</dd></div>
                {profile.verificationNotes && <div><dt className="text-xs text-slate-500">{t("Verification notes")}</dt><dd className="break-words">{profile.verificationNotes}</dd></div>}
              </>
            )}
          </dl>
          {'crops' in account && (
            <section className="space-y-2">
              <h3 className="text-sm font-bold">{t("Registered crops")}</h3>
              {account.crops.length ? (
                <ul className="flex flex-wrap gap-2">
                  {account.crops.map(crop => <li key={crop.id}><Badge variant="info">{domainText(crop.name, t)} · {number(crop.landArea)}{' '}{t("acres")}</Badge></li>)}
                </ul>
              ) : <p className="text-sm text-slate-600">{t("No registered crops.")}</p>}
            </section>
          )}
        </>
      )}
    </Modal>
  )
}

export function AdminAccountsPage({ directory }: { directory: AccountDirectory }) {
  const { number, t } = useI18n()
  const farmerDirectory = directory === 'farmers'
  const resource = useResource<AdminAccount[]>(farmerDirectory ? getAdminFarmers : getAdminShops)
  const [query, setQuery] = useState('')
  const [viewing, setViewing] = useState<number | null>(null)
  const [changing, setChanging] = useState<AdminAccount | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const results = resource.data?.filter(account => {
    const terms = [displayName(account), account.fullName, locationOf(account), account.mobileNumber ?? '']
    if (account.profile && 'dealerLicenseNumber' in account.profile) terms.push(account.profile.dealerLicenseNumber)
    return terms.some(term => term.toLowerCase().includes(query.trim().toLowerCase()))
  })
  const Icon = farmerDirectory ? Users : Store

  async function changeStatus() {
    if (!changing || busy) return
    setBusy(true)
    setError('')
    try {
      const updated = await setAccountStatus(directory, changing.userId, !changing.enabled)
      resource.replace((resource.data ?? []).map(account => account.userId === updated.userId ? updated : account))
      setNotice(`${displayName(updated)} is now ${updated.enabled ? 'active' : 'inactive'}.`)
      setChanging(null)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Unable to change the account status.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="flex items-center gap-2 text-2xl font-bold"><Icon size={22} className="text-emerald-700" aria-hidden="true" />
          {farmerDirectory ? t("Farmer Directory & Landholdings") : t("Agri Shop & Dealer Directory")}
        </h1>
        {!farmerDirectory && (
          <Link to="/admin/shop-verification" className="inline-flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-200">
            <ShieldCheck size={17} aria-hidden="true" />{t("Verification Queue")}{' '}</Link>
        )}
      </header>
      <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">{farmerDirectory ? t("Search farmers") : t("Search shops")}</span>
          <Search size={16} className="absolute left-3 top-3 text-slate-400" aria-hidden="true" />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            placeholder={farmerDirectory ? t("Search by name, location, or mobile") : t("Search by shop, owner, location, or license")}
            className={`${fieldClass} pl-9`} />
        </label>
        {results && <Badge variant="info">{number(results.length)} {t(farmerDirectory ? 'Farmers' : 'Shops')}</Badge>}
      </div>
      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{t(notice)}</p>}
      {!results ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t(farmerDirectory ? 'Loading farmers…' : 'Loading shops…')} /> : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
          {results.length === 0 ? <p className="p-6 text-sm text-slate-600">{t(farmerDirectory ? 'No farmers match this search.' : 'No shops match this search.')}</p> : (
            <table className="w-full min-w-[650px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th scope="col" className="px-4 py-3">{farmerDirectory ? t("Farmer") : t("Shop / Owner")}</th>
                  <th scope="col" className="px-4 py-3">{t("Location")}</th>
                  <th scope="col" className="px-4 py-3">{farmerDirectory ? t("Land & Crops") : t('Dealer license')}</th>
                  <th scope="col" className="px-4 py-3">{t("Status")}</th>
                  <th scope="col" className="px-4 py-3 text-right">{t("Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map(account => {
                  const profile = account.profile
                  return (
                    <tr key={account.userId}>
                      <td className="px-4 py-4">
                        <p className="font-bold text-slate-900">{displayName(account)}</p>
                        {!farmerDirectory && <p className="mt-1 text-slate-600">{account.fullName}</p>}
                        <p className="mt-1 text-slate-500">{account.mobileNumber || t('No mobile number')}</p>
                      </td>
                      <td className="px-4 py-4 text-slate-600"><MapPin size={13} className="mr-1 inline text-slate-400" aria-hidden="true" />{locationOf(account)}</td>
                      <td className="px-4 py-4">
                        {profile && 'landholdingAcres' in profile && 'crops' in account ? (
                          <>
                            <p className="font-semibold">{number(profile.landholdingAcres)}{' '}{t("acres")}</p>
                            <ul className="mt-1 flex flex-wrap gap-1">
                              {account.crops.map(crop => <li key={crop.id}><Badge variant="info">{domainText(crop.name, t)}</Badge></li>)}
                            </ul>
                          </>
                        ) : profile && 'dealerLicenseNumber' in profile ? profile.dealerLicenseNumber : '—'}
                      </td>
                      <td className="space-y-1 px-4 py-4">
                        <div><Badge variant={account.enabled ? 'success' : 'default'}>{account.enabled ? t("Active") : t("Inactive")}</Badge></div>
                        {profile && 'verificationStatus' in profile && <VerificationBadge status={profile.verificationStatus} />}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button type="button" aria-label={t('View details for {name}', { name: displayName(account) })} title={t("View details")}
                            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100" onClick={() => setViewing(account.userId)}>
                            <Eye size={16} />
                          </button>
                          <button type="button" onClick={() => {setError(''); setNotice(''); setChanging(account)}}
                            className={`rounded-lg px-2.5 py-2 font-semibold ${account.enabled ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                            {account.enabled ? t("Deactivate") : t("Activate")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>

      )}
      {viewing !== null && <AccountDetails directory={directory} userId={viewing} close={() => setViewing(null)} />}
      {changing && (
        <Modal title={changing.enabled ? t("Deactivate Account") : t("Activate Account")} busy={busy} onClose={() => setChanging(null)}>
          <p className="text-sm text-slate-700">{changing.enabled ? t("Deactivate") : t("Activate")} <strong>{displayName(changing)}</strong>?</p>
          <FormError message={error} />
          <div className="flex justify-end gap-3">
            <button type="button" disabled={busy} onClick={() => setChanging(null)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold">{t("Cancel")}</button>
            <button type="button" disabled={busy} onClick={() => void changeStatus()}
              className={`rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-60 ${changing.enabled ? 'bg-rose-700' : 'bg-emerald-700'}`}>
              {busy ? t("Saving…") : changing.enabled ? t("Deactivate") : t("Activate")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
