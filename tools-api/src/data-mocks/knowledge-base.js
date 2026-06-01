export const knowledgeBase = [
  {
    intent: 'cancelamento',
    title: 'Fluxo de Cancelamento',
    answer:
      'Identifique o motivo da solicitação, avalie risco de churn e priorize retenção quando aplicável.'
  },

  {
    intent: 'suporte_tecnico',
    title: 'Suporte Técnico',
    answer:
      'Solicite reinício do equipamento, valide internet, reproduza o erro e confirme se o problema foi resolvido.'
  },

  {
    intent: 'indisponibilidade',
    title: 'Serviço Indisponível',
    answer:
      'Verifique conectividade, horário da falha e impacto. Caso persista, escale para equipe técnica.'
  },

  {
    intent: 'cobranca',
    title: 'Cobrança',
    answer:
      'Consultar última fatura, informar valor e vencimento e oferecer encaminhamento ao financeiro.'
  },

  {
    intent: 'segunda_via',
    title: 'Segunda Via',
    answer: 'Localizar fatura em aberto e disponibilizar link de pagamento.'
  },

  {
    intent: 'comercial',
    title: 'Comercial',
    answer:
      'Apresentar planos, funcionalidades e direcionar para equipe comercial quando necessário.'
  },

  {
    intent: 'reclamacao',
    title: 'Reclamação',
    answer:
      'Demonstrar empatia, registrar ocorrência, identificar impacto e avaliar necessidade de intervenção humana.'
  },

  {
    intent: 'saudacao',
    title: 'Saudação',
    answer: 'Cumprimente cordialmente e identifique a necessidade do cliente.'
  },

  {
    intent: 'desconhecido',
    title: 'Classificação Indefinida',
    answer:
      'Quando a intenção não estiver clara, faça uma única pergunta objetiva para entender a solicitação.'
  }
]
