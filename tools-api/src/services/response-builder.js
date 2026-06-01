export function buildResponseMessage({
  classification,
  customer,
  churn,
  ticket,
  invoice,
  existingTicket
}) {
  const customerName = customer?.name ? customer.name.split(' ')[0] : null
  const greeting = customerName ? `${customerName}, ` : ''

  if (classification.intent === 'saudacao') {
    return `${greeting}olá! Sou o assistente de triagem. Como posso ajudar hoje?`
  }

  if (classification.intent === 'confirmacao_resolucao') {
    return `${greeting}que bom que voltou a funcionar. Vou marcar este atendimento como resolvido. Caso precise de algo mais, é só me chamar.`
  }

  if (classification.intent === 'nao_resolvido') {
    return `${greeting}entendi. Como o problema continua, vou escalar este atendimento para intervenção humana com prioridade. Nossa equipe responsável dará sequência ao caso.`
  }

  if (classification.intent === 'cancelamento') {
    if (churn.handoffRequired) {
      return `${greeting}entendo sua insatisfação e sinto muito pela experiência. Já registrei sua solicitação como prioridade alta e vou encaminhar para análise humana. Para eu direcionar corretamente: o problema está relacionado à cobrança, suporte técnico ou funcionamento do serviço?`
    }

    return `${greeting}entendo sua solicitação de cancelamento e sinto muito pela insatisfação. Registrei o atendimento para análise da equipe responsável. Para ajudar no direcionamento: o principal motivo é cobrança, suporte técnico ou funcionamento do serviço?`
  }

  if (
    classification.intent === 'suporte_tecnico' ||
    classification.intent === 'indisponibilidade'
  ) {
    return `${greeting}registrei seu atendimento técnico. Antes de escalar, tente por favor reiniciar o equipamento, verificar sua conexão com a internet e acessar novamente em alguns minutos. Você pode me confirmar se voltou a funcionar?`
  }

  if (
    classification.intent === 'cobranca' ||
    classification.intent === 'segunda_via'
  ) {
    if (invoice) {
      const amount = invoice.amount.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      })

      if (invoice.status === 'open') {
        const linkText = invoice.paymentUrl
          ? ` Você pode acessar por aqui: ${invoice.paymentUrl}`
          : ''

        return `${greeting}encontrei uma fatura em aberto no valor de ${amount}, com vencimento em ${invoice.dueDate}.${linkText} Registrei essa consulta no atendimento.`
      }

      if (invoice.status === 'overdue') {
        return `${greeting}localizei uma fatura vencida no valor de ${amount}, com vencimento em ${invoice.dueDate}. Registrei o atendimento para acompanhamento financeiro. Deseja que eu encaminhe a segunda via?`
      }

      if (invoice.status === 'paid') {
        return `${greeting}localizei sua última fatura no valor de ${amount}, com status pago. Registrei sua solicitação para histórico de atendimento.`
      }

      return `${greeting}localizei uma fatura no valor de ${amount}, com status ${invoice.status}. Registrei sua solicitação para acompanhamento financeiro.`
    }

    return `${greeting}não localizei uma fatura em aberto para este contato. Registrei sua solicitação para que o financeiro possa verificar os dados com segurança.`
  }

  if (classification.intent === 'comercial') {
    return `${greeting}posso te ajudar com informações comerciais. Registrei seu interesse e posso direcionar para o time responsável. Você quer conhecer planos, valores ou funcionalidades?`
  }

  if (classification.intent === 'reclamacao') {
    return `${greeting}sinto muito pela experiência. Registrei sua reclamação para acompanhamento da equipe responsável. Para eu direcionar melhor: o problema está relacionado à cobrança, suporte técnico ou funcionamento do serviço?`
  }

  if (ticket || existingTicket) {
    return `${greeting}registrei sua mensagem no atendimento em andamento. Para eu direcionar melhor: você pode me dar mais detalhes sobre o que aconteceu?`
  }

  return `${greeting}entendi sua mensagem. Para eu te ajudar melhor, você pode me explicar se precisa de suporte técnico, cobrança, comercial ou cancelamento?`
}
