import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { ClipboardList, MapPin, MessageSquare, Package, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/common/Badge'
import { ResourceStatus } from '../../components/common/ResourceStatus'
import { ProductImage } from '../../components/shared/CatalogView'
import { DashboardHero, PanelHeader, RecentOrders, SummaryCard, dashboardLink, dashboardPanel, heroLink } from '../../components/shared/DashboardView'
import { useResource } from '../../hooks/useResource'
import { countActiveOrders, countAll, countStatus, getFarmerDashboard } from '../../services/dashboardService'

export default function FarmerDashboard() {
  const { t, number, date, money } = useI18n()
  const resource = useResource(getFarmerDashboard)
  const data = resource.data
  if (!data) return <ResourceStatus error={resource.error} retry={resource.reload} loading={t("Loading your farm dashboard…")} />

  const address = [data.profile.village, data.profile.district, data.profile.state].filter(Boolean).join(', ')
  return (
    <div className="space-y-5">
      <DashboardHero title={t("Namaste,") + " " + data.profile.name} description={address ? address + " " + t("· Farmer Dashboard") : t("Farmer Dashboard")} tone="farmer">
        <Link to="/farmer/crops/new" className={heroLink}>{t("Register New Crop")}</Link>
        <Link to="/farmer/products" className={heroLink}>{t("Browse Agri Inputs")}</Link>
      </DashboardHero>
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label={t("Farm summary")}>
        <SummaryCard label={t("Active Crops")} value={data.cropStats.active} detail={t('{count} acres registered for crops', { count: number(data.cropStats.acreage) })} icon={Sprout} to="/farmer/crops" />
        <SummaryCard label={t("Pending Requirements")} value={countStatus(data.requirements, 'PENDING')} detail={t('{count} submitted', { count: number(countAll(data.requirements)) })} icon={ClipboardList} to="/farmer/requirements" />
        <SummaryCard label={t("Submitted Enquiries")} value={countAll(data.enquiries)} detail={t('{count} responded', { count: number(countStatus(data.enquiries, 'RESPONDED')) })} icon={MessageSquare} to="/farmer/products?enquiries=open" />
        <SummaryCard label={t("Active Orders")} value={countActiveOrders(data.orders)} detail={t('{count} completed', { count: number(countStatus(data.orders, 'COMPLETED')) })} icon={Package} to="/farmer/orders" />
      </section>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className={dashboardPanel}>
          <PanelHeader title={t("My Registered Crops")} to="/farmer/crops" action={t("View Crops")} />
          {data.profile.acres != null && <p className="mb-3 text-xs text-slate-600">{t('{count} acres in your farm profile', { count: number(data.profile.acres) })}</p>}
          {data.crops.length === 0 ? <p className="text-sm text-slate-600">{t("No crops registered yet.")}</p> : (
            <ul className="grid gap-3 sm:grid-cols-2">{data.crops.map(crop => <li key={crop.id} className="space-y-2 rounded-2xl border border-slate-200 p-3">
              <Badge variant="success">{t(crop.season)}</Badge>
              <h3 className="break-words font-bold">{domainText(crop.name, t)}</h3>
              <p className="text-sm text-slate-600">{crop.variety} · {number(crop.acres)}{' '}{t("acres")}</p>
              <p className="text-xs text-slate-700">{t(crop.stage)} · {t(crop.health)}</p>
              <p className="text-xs text-slate-600">{t("Expected harvest")}{' '}{date(crop.harvest)}</p>
            </li>)}</ul>
          )}
        </section>
        <section className={dashboardPanel}>
          <PanelHeader title={t("Available Agri Inputs")} to="/farmer/products" action={t("Marketplace")} />
          {data.products.length === 0 ? <p className="text-sm text-slate-600">{t("No products are currently available.")}</p> : (
            <ul className="divide-y divide-slate-100">{data.products.map(product => <li key={product.id} className="flex gap-3 py-3">
              <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-emerald-50"><ProductImage product={product} /></div>
              <div className="min-w-0">
                <Link to={'/farmer/products/' + product.id} className={dashboardLink + ' break-words'}>{product.name}</Link>
                <p className="text-xs text-slate-600"><MapPin className="mr-1 inline" size={12} />{product.shopName} · {domainText(product.category, t)}</p>
                <p className="text-sm font-bold">{money(product.price)} / {domainText(product.unit, t)}</p>
              </div>
            </li>)}</ul>
          )}
        </section>
      </div>
      <RecentOrders rows={data.recentOrders} scope="farmer" />
    </div>
  )
}
