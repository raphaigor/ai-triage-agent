import { customers } from '../data-mocks/customers.js'
import { extractDigits, normalizeText } from './text-utils.js'

export function findCustomer({ phone, chatId, senderName }) {
  const digits = extractDigits(phone || chatId)

  const byPhone = customers.find((customer) => {
    const customerPhone = extractDigits(customer.phone)

    return digits.includes(customerPhone) || customerPhone.includes(digits)
  })

  if (byPhone) {
    return byPhone
  }

  const normalizedSender = normalizeText(senderName)

  if (!normalizedSender) {
    return null
  }

  return (
    customers.find((customer) =>
      normalizeText(customer.name).includes(normalizedSender)
    ) ||
    customers.find((customer) =>
      normalizedSender.includes(normalizeText(customer.name))
    ) ||
    null
  )
}
