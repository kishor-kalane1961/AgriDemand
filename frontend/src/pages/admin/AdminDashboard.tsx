import { useI18n } from '../../i18n/locale'
import { ClipboardList, FolderKanban, Package, ShieldCheck, Sprout, Store, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { ActivityChart, MeasureChart } from '../../components/shared/DashboardCharts'
import { DashboardHero, OrderStatusTotals, PanelHeader, SummaryCard, dashboardLink, dashboardPanel, heroLink } from '../../components/shared/DashboardView'
import { useResource } from '../../hooks/useResource'
import { countAll, countStatus, getAdminDashboard } from '../../services/dashboardService'

export function AdminDashboard() {
  const { money, date, t, number } = useI18n()
  const resource = useResource(getAdminDashboard)
  const data = resource.data
  if (!data) return <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading platform dashboard…")} />

  const farmer = data.accounts.filter(row => row.role === 'FARMER')
  const shop = data.accounts.filter(row => row.role === 'SHOP_OWNER')
  const enabled = (rows: typeof farmer) => countAll(rows.filter(row => row.enabled))
  const accountDetail = (rows: typeof farmer) => t('{count} active · {inactive} inactive', { count: number(enabled(rows)), inactive: number(countAll(rows) - enabled(rows)) })
  return (
    <div className="space-y-5">
      <DashboardHero title={t("Admin Dashboard")} description={t("Platform accounts, catalog and transactions")} tone="admin">
        <Link to="/admin/shop-verification" className={heroLink}>{t("Review Shop Applications")}</Link>
        <Link to="/admin/analytics" className={heroLink}>{t("Platform Analytics")}</Link>
        <Link to="/admin/support-messages" className={heroLink}>{t("Support messages")}</Link>
      </DashboardHero>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("Platform summary")}>
        <SummaryCard label={t("Total Farmers")} value={countAll(farmer)} detail={accountDetail(farmer)} icon={Users} to="/admin/farmers" />
        <SummaryCard label={t("Total Shops")} value={countAll(shop)} detail={accountDetail(shop)} icon={Store} to="/admin/shops" />
        <SummaryCard label={t("Pending Audits")} value={countStatus(data.verification, 'PENDING')} detail={t('{approved} approved · {rejected} rejected', { approved: number(countStatus(data.verification, 'APPROVED')), rejected: number(countStatus(data.verification, 'REJECTED')) })} icon={ShieldCheck} to="/admin/shop-verification" />
        <SummaryCard label={t("Total Catalog SKUs")} value={data.products} icon={Package} to="/admin/products" />
        <SummaryCard label={t("Product Categories")} value={data.categories} icon={FolderKanban} to="/admin/categories" />
        <SummaryCard label={t("Total Orders")} value={countAll(data.orders)} detail={money(data.completedTrade) + " " + t("completed trade")} icon={ClipboardList} to="/admin/orders" />
        <SummaryCard label={t("Registered Crops")} value={data.crops} icon={Sprout} to="/admin/analytics" />
      </section>
      <div className="grid gap-4 xl:grid-cols-2">
        <MeasureChart title={t("Registered Crop Acreage by Type")} rows={data.cropAcreage} unit="acres" />
        <ActivityChart rows={data.activity} />
        <section className={dashboardPanel}>
          <PanelHeader title={t("Dealer Verification Queue")} to="/admin/shop-verification" action={t("Review Shops")} />
          {data.pendingShops.length === 0 ? <p className="text-sm text-slate-600">{t("No shops are awaiting review.")}</p> : (
            <ul className="divide-y divide-slate-100">{data.pendingShops.map(shop => <li key={shop.id} className="py-2.5 text-sm">
              <strong>{shop.name}</strong><span className="ml-2 text-slate-600">{shop.district}</span>
            </li>)}</ul>
          )}
        </section>
        <section className={dashboardPanel}>
          <PanelHeader title={t("Recent Registrations")} />
          {data.recentRegistrations.length === 0 ? <p className="text-sm text-slate-600">{t("No registrations yet.")}</p> : (
            <ul className="divide-y divide-slate-100">{data.recentRegistrations.map(account => <li key={account.id} className="flex flex-wrap justify-between gap-2 py-2.5 text-sm">
              <Link className={dashboardLink} to={account.role === 'FARMER' ? '/admin/farmers' : '/admin/shops'}>{account.name}</Link>
              <time dateTime={account.date} className="text-xs text-slate-600">{date(account.date)}</time>
            </li>)}</ul>
          )}
        </section>
      </div>
      <section className={dashboardPanel}><PanelHeader title={t("Order Status")} to="/admin/orders" action={t("View Transactions")} /><OrderStatusTotals rows={data.orders} /></section>
    </div>
  )
}
