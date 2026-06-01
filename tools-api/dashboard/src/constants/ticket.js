export const STATUS_LABELS = {
  created: 'Criado',
  in_progress: 'Em atendimento',
  waiting_customer: 'Aguardando cliente',
  resolved: 'Resolvido',
  human_intervention: 'Intervenção humana',
  cancelled: 'Cancelado'
}

export const RISK_LABELS = {
  low: 'Baixo',
  medium: 'Médio',
  high: 'Alto'
}

export const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'created', label: 'Criado' },
  { value: 'in_progress', label: 'Em atendimento' },
  { value: 'waiting_customer', label: 'Aguardando cliente' },
  { value: 'resolved', label: 'Resolvido' },
  { value: 'human_intervention', label: 'Intervenção humana' },
  { value: 'cancelled', label: 'Cancelado' }
]

export const RISK_OPTIONS = [
  { value: '', label: 'Todos os riscos' },
  { value: 'low', label: 'Baixo' },
  { value: 'medium', label: 'Médio' },
  { value: 'high', label: 'Alto' }
]

export const INTENT_LABELS = {
  cancelamento: 'Cancelamento',
  reclamacao: 'Reclamação',
  suporte_tecnico: 'Suporte Técnico',
  indisponibilidade: 'Indisponibilidade do Serviço',
  cobranca: 'Cobrança',
  segunda_via: '2ª Via de Fatura',
  comercial: 'Comercial',
  saudacao: 'Saudação',
  confirmacao_resolucao: 'Confirmação de Resolução',
  nao_resolvido: 'Problema Não Resolvido',
  desconhecido: 'Não Classificado'
}

export const PRIORITY_LABELS = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta'
}
