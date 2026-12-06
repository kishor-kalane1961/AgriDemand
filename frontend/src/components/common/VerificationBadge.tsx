import { useI18n } from '../../i18n/locale'
import { Badge } from './Badge'
import type { VerificationStatus } from '../../services/shopProfileService'

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const { t } = useI18n()
  const label = { APPROVED: 'Verified dealer', PENDING: 'Pending verification', REJECTED: 'Rejected' }[status]
  const variant = { APPROVED: 'success', PENDING: 'warning', REJECTED: 'danger' } as const
  return <Badge variant={variant[status]}>{t(label)}</Badge>
}
