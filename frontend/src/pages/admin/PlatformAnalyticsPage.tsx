import { useI18n } from '../../i18n/locale'
import { IndianRupee, Package, ShieldCheck, Users } from 'lucide-react'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { ActivityChart, MeasureChart } from '../../components/shared/DashboardCharts'
import { OrderStatusTotals, PanelHeader, SummaryCard, dashboardPanel } from '../../components/shared/DashboardView'
import { useResource } from '../../hooks/useResource'
import { countAll, countStatus, getAdminAnalytics } from '../../services/dashboardService'

export function PlatformAnalyticsPage() {
  const { money, t, number } = useI18n()
  const resource = useResource(getAdminAnalytics)
  const data = resource.data
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{t("Platform Analytics")}</h1>
      {!data ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading platform analytics…")} /> : <>
        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("Platform analytics summary")}>
          <SummaryCard label={t("Registered Farmers")} value={countAll(data.accounts.filter(a => a.role === 'FARMER'))} icon={Users} to="/admin/farmers" />
          <SummaryCard label={t("Verified Dealer Network")} value={countStatus(data.verification, 'APPROVED')} icon={ShieldCheck} to="/admin/shop-verification" />
          <SummaryCard label={t("Completed Trade Volume")} value={money(data.completedTrade)} detail={t("Completed order totals")} icon={IndianRupee} to="/admin/orders" />
          <SummaryCard label={t("Catalog Products")} value={data.products} detail={t('{count} categories', { count: number(data.categories) })} icon={Package} to="/admin/products" />
        </section>
        <div className="grid gap-4 xl:grid-cols-2">
          <ActivityChart rows={data.activity} />
          <MeasureChart title={t("Regional Farmer Crop Acreage")} rows={data.regionalAcreage} unit="acres" />
          <MeasureChart title={t("Product Distribution by Category")} rows={data.productsByCategory} />
          <section className={dashboardPanel}><PanelHeader title={t("Order Status Distribution")} /><OrderStatusTotals rows={data.orders} /></section>
        </div>
      </>}
    </div>
  )
}
