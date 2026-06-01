import {
  STATUS_LABELS,
  RISK_LABELS,
  INTENT_LABELS,
  PRIORITY_LABELS
} from '../constants/ticket'

export function formatDate(value) {
  if (!value) return '-'

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value))
}

export function formatStatus(status) {
  return STATUS_LABELS[status] || status || '-'
}

export function formatRisk(risk) {
  return RISK_LABELS[risk] || risk || '-'
}

export function formatIntent(intent) {
  return INTENT_LABELS[intent] || intent || '-'
}

export function formatPriority(priority) {
  return PRIORITY_LABELS[priority] || priority || '-'
}
