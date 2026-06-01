import { randomUUID } from 'crypto'

export function createInteraction({
  channel,
  chatId,
  phone,
  senderName,
  message,
  customer,
  classification,
  churn,
  ticket,
  responseMessage
}) {
  return {
    id: `int_${randomUUID()}`,
    channel,
    chatId,
    phone,
    senderName,
    customerId: customer?.id || null,
    customerName: customer?.name || senderName || null,
    message,
    intent: classification.intent,
    sentiment: classification.sentiment,
    urgency: classification.urgency,
    risk: churn.risk,
    ticketId: ticket?.id || null,
    responseMessage,
    createdAt: new Date().toISOString()
  }
}
