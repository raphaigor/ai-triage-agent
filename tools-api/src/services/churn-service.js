export function analyzeChurn({ classification, customer }) {
  let score = 0
  const reasons = []

  if (classification.intent === 'cancelamento') {
    score += 40
    reasons.push('Cliente mencionou cancelamento')
  }

  if (classification.sentiment === 'negativo') {
    score += 25
    reasons.push('Sentimento negativo identificado')
  }

  if (customer?.plan === 'Premium' || customer?.tags?.includes('high_value')) {
    score += 15
    reasons.push('Cliente de alto valor')
  }

  if (customer?.openTickets >= 2) {
    score += 10
    reasons.push('Cliente possui chamados recentes')
  }

  if (customer?.lastNps && customer.lastNps <= 6) {
    score += 10
    reasons.push('NPS baixo')
  }

  const risk = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low'

  return {
    score,
    risk,
    reasons,
    handoffRequired: risk === 'high'
  }
}
