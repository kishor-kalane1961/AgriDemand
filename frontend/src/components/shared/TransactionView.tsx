import { useI18n } from '../../i18n/locale'
import { Badge } from '../common/Badge'
import { orderStatusLabels, type OrderStatus } from '../../services/transactionService'

export const transactionCard = 'ui-card'
export const transactionButton = 'ui-button ui-button-primary'
export const transactionSecondary = 'ui-button ui-button-secondary'

export function OrderBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n()
  const variant = { PENDING: 'warning', CONFIRMED: 'info', PROCESSING: 'info', READY: 'success', COMPLETED: 'success', CANCELLED: 'danger' } as const
  return <Badge variant={variant[status]}>{t(orderStatusLabels[status])}</Badge>
}
