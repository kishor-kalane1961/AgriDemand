import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { AlertTriangle, Clock, IndianRupee, MessageSquare, Package, Store } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { MeasureChart } from '../../components/shared/DashboardCharts'
import { DashboardHero, OrderStatusTotals, PanelHeader, RecentOrders, SummaryCard, dashboardLink, dashboardPanel, heroLink } from '../../components/shared/DashboardView'
import { useAuth } from '../../context/AuthContext'
import { useResource } from '../../hooks/useResource'
import { countActiveOrders, countAll, countStatus, getShopDashboard } from '../../services/dashboardService'

export default function ShopOwnerDashboard() {
  const { money, number, t } = useI18n()
  const { user } = useAuth()
  const resource = useResource(getShopDashboard)
  const data = resource.data
  if (!data) return <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading your shop dashboard…")} />

  const stock = data.inventory
  return (
    <div className="space-y-5">
      <DashboardHero title={t("Shop Owner Dashboard")} description={user?.fullName ?? t('Agri Retail Portal')} tone="shop">
        <Link to="/shop/products/new" className={heroLink}>{t("Add New Product")}</Link>
        <Link to="/shop/analytics" className={heroLink}>{t("View Analytics")}</Link>
      </DashboardHero>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("Shop summary")}>
        <SummaryCard label={t("Total Products")} value={stock.products} icon={Store} to="/shop/products" />
        <SummaryCard label={t("Stock Value")} value={money(stock.value)} icon={IndianRupee} to="/shop/inventory" />
        <SummaryCard label={t("Low Stock Items")} value={stock.lowStock} detail={t('{count} out of stock', { count: number(stock.outOfStock) })} icon={AlertTriangle} to="/shop/low-stock" />
        <SummaryCard label={t("Expiring Within 30 Days")} value={stock.expiring} detail={t('{count} expired', { count: number(stock.expired) })} icon={Clock} to="/shop/expiry" />
        <SummaryCard label={t("Pending Enquiries")} value={countStatus(data.enquiries, 'PENDING')} detail={t('{count} received', { count: number(countAll(data.enquiries)) })} icon={MessageSquare} to="/shop/enquiries" />
        <SummaryCard label={t("Pending Orders")} value={countStatus(data.orders, 'PENDING')} detail={t('{count} active', { count: number(countActiveOrders(data.orders)) })} icon={Package} to="/shop/orders" />
        <SummaryCard label={t("Monthly Sales")} value={money(data.monthlySales)} detail={t("Completed order totals")} icon={IndianRupee} to="/shop/sales" />
      </section>
      <div className="grid gap-4 xl:grid-cols-2">
        <MeasureChart title={t("Monthly Sales Trend")} rows={data.salesTrend} currency trend />
        <MeasureChart title={t("Category Sales Breakdown")} rows={data.monthlyCategorySales} currency />
        <section className={dashboardPanel}>
          <PanelHeader title={t("Order Status")} to="/shop/orders" action={t("Manage Orders")} /><OrderStatusTotals rows={data.orders} />
        </section>
        <section className={dashboardPanel}>
          <PanelHeader title={t("Immediate Restock Queue")} to="/shop/low-stock" action={t("View Low Stock")} />
          {data.restock.length === 0 ? <p className="text-sm text-slate-600">{t("No products need restocking.")}</p> : (
            <ul className="divide-y divide-slate-100">{data.restock.map(product => <li key={product.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <Link className={dashboardLink} to="/shop/low-stock">{product.name}</Link>
              <Badge variant="warning">{number(product.quantity)} {domainText(product.unit, t)}{' '}{t("available")}</Badge>
            </li>)}</ul>
          )}
        </section>
      </div>
      <RecentOrders rows={data.recentOrders} scope="shop" />
    </div>
  )
}
