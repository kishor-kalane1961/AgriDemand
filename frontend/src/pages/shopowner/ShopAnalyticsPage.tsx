import { useI18n } from '../../i18n/locale'
import { CalendarDays, IndianRupee, Package } from 'lucide-react'
import { useCallback, useState } from 'react'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { MeasureChart } from '../../components/shared/DashboardCharts'
import { OrderStatusTotals, PanelHeader, SummaryCard, dashboardPanel } from '../../components/shared/DashboardView'
import { useResource } from '../../hooks/useResource'
import { countAll, getShopAnalytics, type Period } from '../../services/dashboardService'

const periods: Record<Period, string> = { DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly', YEARLY: 'Yearly' }

export function ShopAnalyticsPage() {
  const { t, date, money, number } = useI18n()
  const [period, setPeriod] = useState<Period>('MONTHLY')
  const load = useCallback((signal: AbortSignal) => getShopAnalytics(period, signal), [period])
  const resource = useResource(load)
  const data = resource.data

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-bold">{t("Commercial Analytics")}</h1>
        <div role="group" aria-label={t("Sales period")} className="flex flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1">
          {(Object.keys(periods) as Period[]).map(value => <button type="button" key={value}
            aria-pressed={period === value} className={'rounded-xl px-3 py-1.5 text-sm font-semibold ' + (period === value ? 'bg-emerald-700 text-white' : 'text-slate-700 hover:bg-slate-50')}
            onClick={() => { if (period !== value) { resource.reload(); setPeriod(value) } }}>{t(periods[value])}</button>)}
        </div>
      </header>
      {!data ? <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading sales analytics…")} /> : <>
        <p className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16} /> {date(data.from)} – {date(data.through)}{t("(India time)")}</p>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard label={t("Completed Sales")} value={money(data.completedSales)} detail={t("Orders completed in this period, including delivery")} icon={IndianRupee} to="/shop/sales" />
          <SummaryCard label={t("Orders Placed")} value={countAll(data.orders)} detail={t("Orders created in this period")} icon={Package} to="/shop/orders" />
          <SummaryCard label={t("Current Stock Value")} value={money(data.inventory.value)} detail={t('{products} products · {low} low stock', { products: number(data.inventory.products), low: number(data.inventory.lowStock) })} icon={IndianRupee} to="/shop/inventory" />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <MeasureChart title={t("Sales Revenue Trend")} rows={data.salesTrend} currency trend />
          <MeasureChart title={t("Product-Wise Sales Volume")} rows={data.productSales} currency />
          <MeasureChart title={t("Category Sales Breakdown")} rows={data.categorySales} currency />
          <MeasureChart title={t("Current Inventory Value by Category")} rows={data.stockByCategory} currency />
          <section className={dashboardPanel}><PanelHeader title={t("Status of Orders Placed in This Period")} /><OrderStatusTotals rows={data.orders} /></section>
        </div>
        <p className="text-xs text-slate-600">{t("Product and category sales show item subtotals. Search frequency and inventory turnover require recorded search events and stock history.")}</p>
      </>}
    </div>
  )
}
