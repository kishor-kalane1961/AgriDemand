import { domainText } from './domain'
import type { PortalNotification } from '../services/notificationService'
import type { useI18n } from './locale'

type Formats = Pick<ReturnType<typeof useI18n>, 'language' | 't' | 'number' | 'money' | 'date'>

export function notificationText(item: PortalNotification, { language, t, number, money, date }: Formats) {
  const result = { title: item.title, message: item.message }
  if (language === 'en') return result

  const title = item.title
  const message = item.message
  const order = title.match(/#(.+)$/)?.[1]
  const product = title.match(/: (.+)$/)?.[1]
  if (item.type === 'ORDER_STATUS') {
    const status = message.match(/^Your order is (.+)\.$/)?.[1]
    if (order) result.title = t('Order Status Update #{order}', { order })
    if (status) result.message = t('Your order is {status}.', { status: t(status) })
  } else if (item.type === 'ORDER_RECEIVED') {
    const detail = message.match(/^(.+) placed an order for ₹([\d.]+)\.$/)
    if (order) result.title = t('New Order Received #{order}', { order })
    if (detail) result.message = t('{name} placed an order for {amount}.', { name: detail[1], amount: money(Number(detail[2])) })
  } else if (item.type === 'SHOP_VERIFICATION') {
    const status = message.match(/^Your shop verification was (.+)\.$/)?.[1]
    result.title = t(title)
    if (status) result.message = t('Your shop verification was {status}.', { status: t(status) })
  } else if (item.type === 'ENQUIRY_RECEIVED') {
    const detail = message.match(/^(.+) asked about (\d+) (.+?) of (.+)\.$/)
    result.title = t(title)
    if (detail) result.message = t('{name} asked about {quantity} {unit} of {product}.', {
      name: detail[1], quantity: number(Number(detail[2])), unit: domainText(detail[3], t), product: detail[4],
    })
  } else if (item.type === 'LOW_STOCK') {
    const detail = message.match(/^(\d+) (.+) available\. The low-stock threshold is (\d+)\.$/)
    if (product) result.title = t('Low Stock Alert: {product}', { product })
    if (detail) result.message = t('{quantity} {unit} available. The low-stock threshold is {threshold}.', {
      quantity: number(Number(detail[1])), unit: domainText(detail[2], t), threshold: number(Number(detail[3])),
    })
  } else if (item.type === 'EXPIRY') {
    const detail = message.match(/^(.+) (expired|expires) on (\d{4}-\d{2}-\d{2})\.$/)
    if (detail) {
      const expired = detail[2] === 'expired'
      result.title = t(expired ? 'Expired Stock: {product}' : 'Expiry Alert: {product}', { product: detail[1] })
      result.message = t(expired ? '{product} expired on {date}.' : '{product} expires on {date}.', {
        product: detail[1], date: date(detail[3]),
      })
    }
  }
  return result
}
