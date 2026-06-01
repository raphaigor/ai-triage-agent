import { invoices } from '../data-mocks/invoices.js'

export function getLatestInvoice(customerId) {
  if (!customerId) {
    return null
  }

  const customerInvoices = invoices.filter(
    (invoice) => invoice.customerId === customerId
  )

  return (
    customerInvoices.find((invoice) => invoice.status === 'open') ||
    customerInvoices.find((invoice) => invoice.status === 'overdue') ||
    customerInvoices[0] ||
    null
  )
}
