import { randomUUID } from 'crypto'

export const ticketStatuses = [
  'created',
  'in_progress',
  'waiting_customer',
  'resolved',
  'human_intervention',
  'cancelled'
]

export function getOpenTicketByChatId(db, chatId) {
  const openStatuses = [
    'created',
    'in_progress',
    'waiting_customer',
    'human_intervention'
  ]

  return [...db.tickets]
    .reverse()
    .find(
      (ticket) =>
        ticket.chatId === chatId && openStatuses.includes(ticket.status)
    )
}

export function shouldCreateTicket(classification, churn) {
  return (
    [
      'cancelamento',
      'reclamacao',
      'suporte_tecnico',
      'indisponibilidade',
      'cobranca',
      'segunda_via',
      'nao_resolvido'
    ].includes(classification.intent) || churn.risk !== 'low'
  )
}

export function getPriority({ classification, churn }) {
  if (churn.risk === 'high' || classification.urgency === 'high') {
    return 'high'
  }

  if (churn.risk === 'medium' || classification.urgency === 'medium') {
    return 'medium'
  }

  return 'low'
}

export function decideTicketStatus({ classification, churn, existingTicket }) {
  if (classification.intent === 'confirmacao_resolucao' && existingTicket) {
    return 'resolved'
  }

  if (classification.intent === 'nao_resolvido' && existingTicket) {
    return 'human_intervention'
  }

  if (existingTicket?.status === 'human_intervention') {
    return 'human_intervention'
  }

  if (churn.handoffRequired) {
    return 'human_intervention'
  }

  if (
    ['suporte_tecnico', 'indisponibilidade'].includes(classification.intent)
  ) {
    return 'waiting_customer'
  }

  if (existingTicket) {
    return 'in_progress'
  }

  return 'created'
}

export function createTicket({
  channel,
  chatId,
  phone,
  senderName,
  message,
  customer,
  classification,
  churn,
  invoice,
  status
}) {
  return {
    id: `tic_${randomUUID()}`,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: null,
    closedAt: status === 'resolved' ? new Date().toISOString() : null,
    channel,
    chatId,
    customerId: customer?.id || null,
    customerName: customer?.name || senderName || null,
    customerPhone: phone || chatId,
    intent: classification.intent,
    sentiment: classification.sentiment,
    urgency: classification.urgency,
    priority: getPriority({ classification, churn }),
    risk: churn.risk,
    handoffRequired: churn.handoffRequired || status === 'human_intervention',
    summary: classification.summary,
    originalMessage: message,
    invoiceId: invoice?.id || null,
    source: 'ai-triage-agent',
    interactionsCount: 1
  }
}

export function updateTicketFromInteraction({
  ticket,
  message,
  classification,
  churn,
  invoice,
  status
}) {
  ticket.status = status
  ticket.updatedAt = new Date().toISOString()
  ticket.intent = classification.intent
  ticket.sentiment = classification.sentiment
  ticket.urgency = classification.urgency
  ticket.priority = getPriority({ classification, churn })
  ticket.risk = churn.risk
  ticket.handoffRequired =
    churn.handoffRequired || status === 'human_intervention'
  ticket.summary = classification.summary
  ticket.lastMessage = message
  ticket.invoiceId = invoice?.id || ticket.invoiceId || null
  ticket.interactionsCount = (ticket.interactionsCount || 0) + 1

  if (status === 'resolved') {
    ticket.closedAt = new Date().toISOString()
  }

  return ticket
}
