import { normalizeText } from './text-utils.js'

export function classifyMessage(message) {
  const text = normalizeText(message)

  let intent = 'desconhecido'
  let sentiment = 'neutro'
  let urgency = 'low'

  if (
    text.includes('cancelar') ||
    text.includes('cancelamento') ||
    text.includes('quero sair')
  ) {
    intent = 'cancelamento'
    sentiment = 'negativo'
    urgency = 'high'
  } else if (
    text.includes('nao voltou') ||
    text.includes('continua') ||
    text.includes('ainda nao') ||
    text.includes('nao resolveu')
  ) {
    intent = 'nao_resolvido'
    sentiment = 'negativo'
    urgency = 'high'
  } else if (
    text.includes('voltou') ||
    text.includes('funcionou') ||
    text.includes('resolvido') ||
    text.includes('deu certo')
  ) {
    intent = 'confirmacao_resolucao'
    sentiment = 'positivo'
    urgency = 'low'
  } else if (
    text.includes('fora do ar') ||
    text.includes('indisponivel') ||
    text.includes('nao abre') ||
    text.includes('nao funciona') ||
    text.includes('sem acesso') ||
    text.includes('sistema caiu')
  ) {
    intent = 'indisponibilidade'
    sentiment = 'negativo'
    urgency = 'high'
  } else if (
    text.includes('erro') ||
    text.includes('problema') ||
    text.includes('falha') ||
    text.includes('bug') ||
    text.includes('travando')
  ) {
    intent = 'suporte_tecnico'
    sentiment = 'negativo'
    urgency = 'medium'
  } else if (
    text.includes('boleto') ||
    text.includes('fatura') ||
    text.includes('cobranca') ||
    text.includes('valor') ||
    text.includes('vencimento') ||
    text.includes('pagar')
  ) {
    intent = text.includes('segunda via') ? 'segunda_via' : 'cobranca'
    sentiment = 'neutro'
    urgency = 'medium'
  } else if (
    text.includes('preco') ||
    text.includes('plano') ||
    text.includes('contratar') ||
    text.includes('comercial')
  ) {
    intent = 'comercial'
    sentiment = 'neutro'
    urgency = 'medium'
  } else if (
    text === 'oi' ||
    text === 'ola' ||
    text.includes('bom dia') ||
    text.includes('boa tarde') ||
    text.includes('boa noite')
  ) {
    intent = 'saudacao'
    sentiment = 'neutro'
    urgency = 'low'
  } else if (
    text.includes('ruim') ||
    text.includes('pessimo') ||
    text.includes('horrivel') ||
    text.includes('insatisfeito') ||
    text.includes('reclamacao')
  ) {
    intent = 'reclamacao'
    sentiment = 'negativo'
    urgency = 'medium'
  }

  return {
    intent,
    sentiment,
    urgency,
    summary: buildSummary(intent, message)
  }
}

function buildSummary(intent, message) {
  const summaries = {
    cancelamento: 'Cliente demonstra intenção de cancelamento.',
    reclamacao: 'Cliente demonstra insatisfação com o serviço.',
    suporte_tecnico: 'Cliente relata problema técnico.',
    indisponibilidade: 'Cliente relata indisponibilidade ou falha de acesso.',
    cobranca: 'Cliente solicita informação financeira ou de cobrança.',
    segunda_via: 'Cliente solicita segunda via ou dados de fatura.',
    comercial: 'Cliente demonstra interesse comercial.',
    saudacao: 'Cliente iniciou contato com saudação.',
    confirmacao_resolucao: 'Cliente informou que o problema foi resolvido.',
    nao_resolvido: 'Cliente informou que o problema ainda não foi resolvido.',
    desconhecido: 'Mensagem recebida sem intenção clara.'
  }

  return summaries[intent] || `Mensagem recebida: ${message}`
}
