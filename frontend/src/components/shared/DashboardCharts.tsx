import { domainText } from '../../i18n/domain'
import { useI18n } from '../../i18n/locale'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Measure } from '../../services/dashboardService'
import { PanelHeader, dashboardPanel } from './DashboardView'

const axisTick = { fontSize: 12, fill: 'rgb(var(--ui-muted))' }
const tooltip = {
  contentStyle: {
    background: 'rgb(var(--ui-surface))',
    border: '1px solid rgb(var(--ui-border))',
    borderRadius: 'var(--ui-control-radius)',
    boxShadow: 'var(--ui-raised-shadow)',
    maxWidth: 'min(17rem, 65vw)',
    whiteSpace: 'normal',
    fontSize: '0.875rem',
  },
  itemStyle: { whiteSpace: 'normal' as const },
  labelStyle: { color: 'rgb(var(--ui-text))', fontWeight: 700 },
  cursor: { stroke: '#b7cebf', fill: '#eef6ef' },
}

function chartDate(label: string, locale: string) {
  if (locale === 'en-IN') return label
  const hour = label.match(/^(\d{2}):(\d{2})$/)
  if (hour) {
    const format = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 })
    return format.format(Number(hour[1])) + ':' + format.format(Number(hour[2]))
  }
  const withYear = label.match(/^([A-Za-z]{3}) (\d{4})$/)
  const withDay = label.match(/^(\d{1,2}) ([A-Za-z]{3})$/)
  const month = (withYear?.[1] ?? withDay?.[2])?.toLowerCase()
  const index = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(month ?? '')
  if (index < 0) return label
  return new Intl.DateTimeFormat(locale, withYear
    ? { month: 'short', year: 'numeric' }
    : { month: 'short', day: 'numeric' }).format(new Date(Number(withYear?.[2] ?? 2020), index, Number(withDay?.[1] ?? 1)))
}

function ChartValues({ rows, format }: { rows: Measure[]; format: (value: number) => string }) {
  return <ul className="sr-only">{rows.map(row => <li key={row.label}>{row.label} {format(row.value)}</li>)}</ul>
}

export function MeasureChart({ title, rows, currency = false, trend = false, unit }: {
  title: string; rows: Measure[]; currency?: boolean; trend?: boolean; unit?: string
}) {
  const { money, t, locale, number } = useI18n()
  const format = (value: number) => currency ? money(value) : number(value) + (unit ? ' ' + t(unit) : '')
  const translateValue = [t('Category Sales Breakdown'), t('Current Inventory Value by Category'), t('Product Distribution by Category'), t('Registered Crop Acreage by Type')].includes(title)
  const formattedRows = rows.map(row => ({ ...row, label: trend ? chartDate(row.label, locale) : translateValue ? domainText(row.label, t) : row.label }))
  const tip = (value: unknown) => format(Number(value ?? 0))
  const height = trend ? 245 : Math.max(170, rows.length * 40)
  return (
    <section className={dashboardPanel}>
      <PanelHeader title={title} />
      {rows.every(row => row.value === 0) ? <p className="text-sm text-slate-600">{t("No data for this view.")}</p> : <>
        <ChartValues rows={formattedRows} format={format} />
        <ResponsiveContainer className="ui-chart" width="100%" height={height} minWidth={0} initialDimension={{ width: 380, height }}>
          {trend ? <LineChart data={formattedRows} margin={{ top: 8, bottom: 0, left: 0, right: 12 }}>
            <CartesianGrid stroke="#e4ebe5" strokeDasharray="4 4" vertical={false} />
            <XAxis dataKey="label" tick={axisTick} minTickGap={26} />
            <YAxis width={65} tick={axisTick} tickFormatter={value => currency ? '₹' + Number(value).toLocaleString(locale, { notation: 'compact' }) : number(Number(value))} />
            <Tooltip {...tooltip} formatter={tip} />
            <Line type="monotone" dataKey="value" name={title} stroke="rgb(var(--ui-primary))" strokeWidth={2.5} dot={{ r: 2 }} isAnimationActive={false} />
          </LineChart> : <BarChart layout="vertical" data={formattedRows} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="label" type="category" width={128} tick={axisTick} tickFormatter={value => value.length > 19 ? value.slice(0, 18) + '…' : value} />
            <Tooltip {...tooltip} formatter={tip} />
            <Bar dataKey="value" name={title} fill="rgb(var(--ui-primary))" radius={[0, 4, 4, 0]} maxBarSize={18} isAnimationActive={false} />
          </BarChart>}
        </ResponsiveContainer>
      </>}
    </section>
  )
}

export function ActivityChart({ rows }: { rows: { label: string; registrations: number; orders: number }[] }) {
  const { number, t, locale } = useI18n()
  const formattedRows = rows.map(row => ({ ...row, label: chartDate(row.label, locale) }))
  return (
    <section className={dashboardPanel}>
      <PanelHeader title={t("Platform Activity")} />
      {rows.every(row => !row.registrations && !row.orders) ? <p className="text-sm text-slate-600">{t("No activity in the last six months.")}</p> : <>
        <ul className="sr-only">{formattedRows.map(row => <li key={row.label}>{row.label} · {number(row.registrations)}{t("registrations ·")}{' '}{number(row.orders)}{' '}{t("orders")}</li>)}</ul>
        <ResponsiveContainer className="ui-chart" width="100%" height={245} minWidth={0} initialDimension={{ width: 380, height: 245 }}>
          <LineChart data={formattedRows} margin={{ top: 8, right: 12 }}>
            <CartesianGrid stroke="#e4ebe5" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="label" tick={axisTick} minTickGap={16} />
            <YAxis allowDecimals={false} width={42} tickFormatter={value => number(Number(value))} /><Tooltip {...tooltip} /><Legend wrapperStyle={{ fontSize: 14 }} />
            <Line dataKey="registrations" name="Registrations" stroke="rgb(var(--ui-primary))" strokeWidth={2} isAnimationActive={false} />
            <Line dataKey="orders" name={t("Orders")} stroke="#2563eb" strokeWidth={2} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </>}
    </section>
  )
}
