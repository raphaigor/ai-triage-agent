# Arquitetura da Solução

## Visão Geral

O AI Triage Agent foi desenvolvido para demonstrar um fluxo completo de atendimento automatizado utilizando Inteligência Artificial integrada ao WhatsApp.

A solução é composta por quatro camadas principais:

```text
WhatsApp
    ↓
Omni
    ↓
Genie
    ↓
AI Triage Agent
    ↓
Tools API
    ↓
Persistência
    ↓
Dashboard
```

---

# Componentes

## 1. WhatsApp

Canal de entrada das mensagens dos usuários.

Responsável apenas pela comunicação com o cliente.

Nenhuma regra de negócio é implementada nesta camada.

---

## 2. Omni

Responsável pela integração com o canal WhatsApp.

Funções:

- Recebimento das mensagens
- Gerenciamento da sessão do canal
- Encaminhamento dos eventos para o agente
- Envio das respostas geradas

A comunicação entre Omni e o agente ocorre através do Genie.

---

## 3. Genie

Responsável pela orquestração do agente.

Funções:

- Gerenciamento de sessões
- Execução do agente
- Comunicação entre Omni e Agent
- Contextualização das mensagens

O Genie não contém regras de negócio específicas do atendimento.

---

## 4. AI Triage Agent

Camada responsável pela tomada de decisão operacional.

Funções:

- Receber a mensagem do cliente
- Acionar a Tools API
- Interpretar o resultado
- Enviar resposta ao WhatsApp

Para reduzir complexidade e acoplamento, o agente utiliza apenas um endpoint principal:

```text
POST /triage/process
```

Dessa forma toda regra operacional permanece centralizada na API.

---

# Tools API

A Tools API concentra toda a lógica de negócio.

## Responsabilidades

### Classificação

Identificação automática de:

- saudação
- cancelamento
- reclamação
- cobrança
- segunda via
- comercial
- suporte técnico
- indisponibilidade
- confirmação de resolução

---

### Clientes

Consulta de dados cadastrais.

Exemplo:

```json
{
  "id": "cus_001",
  "name": "Raphael Igor",
  "plan": "Premium"
}
```

---

### Financeiro

Consulta de informações financeiras.

Exemplo:

```json
{
  "id": "inv_001",
  "amount": 189.9,
  "status": "open"
}
```

---

### Churn

Avaliação de risco de cancelamento baseada em:

- intenção
- sentimento
- plano
- NPS
- tickets anteriores

Resultado:

```json
{
  "risk": "low | medium | high"
}
```

---

### Tickets

Gerenciamento operacional dos atendimentos.

Cada conversa pode gerar ou atualizar um ticket.

Status suportados:

```text
created
in_progress
waiting_customer
resolved
human_intervention
cancelled
```

---

### Interações

Registro completo do histórico.

Cada mensagem recebida gera uma interação contendo:

- mensagem do cliente
- classificação
- ticket relacionado
- resposta enviada

---

# Persistência

Para simplificar a demonstração técnica foi utilizada persistência em arquivo JSON.

Estrutura:

```json
{
  "tickets": [],
  "interactions": []
}
```

Essa abordagem permite:

- execução local simples
- setup rápido
- ausência de dependências externas

Em um cenário produtivo a persistência seria substituída por banco relacional ou NoSQL.

---

# Dashboard

Aplicação Vue 3 responsável pelo monitoramento operacional.

## Funcionalidades

### Indicadores

- Total de tickets
- Interações
- Risco alto
- Resolvidos
- Intervenções humanas

---

### Gestão de Tickets

- Busca
- Filtros
- Alteração de status
- Visualização detalhada

---

### Histórico

Visualização completa da conversa entre:

- cliente
- agente

---

# Decisões Arquiteturais

## Endpoint Único

Ao invés de permitir que o agente faça diversas chamadas:

```text
/customers
/churn
/tickets
/interactions
```

foi criado um endpoint único:

```text
POST /triage/process
```

Benefícios:

- menor acoplamento
- agente mais simples
- manutenção facilitada
- evolução centralizada

---

## Separação de Responsabilidades

### Agent

Orquestração.

### API

Regras de negócio.

### Dashboard

Observabilidade.

Essa separação reduz dependências entre componentes.

---

## Frontend Componentizado

O dashboard foi construído utilizando:

- Composition API
- Composables
- Componentes reutilizáveis

Estrutura:

```text
components/
composables/
services/
constants/
utils/
```

Essa organização facilita manutenção e escalabilidade.

---

# Possíveis Evoluções

## Persistência

Substituição do JSON por:

- PostgreSQL
- MongoDB

---

## IA

Utilização de LLM para:

- classificação contextual
- resumo automático
- respostas dinâmicas

---

## Atendimento Humano

Integração com:

- Zendesk
- Freshdesk
- HubSpot
- Salesforce

---

## Métricas

Inclusão de:

- SLA
- tempo médio de atendimento
- tempo médio de resolução
- taxa de retenção
- taxa de escalonamento

---

# Resultado

A solução demonstra uma arquitetura orientada a agentes de IA, capaz de automatizar processos operacionais de atendimento, registrar eventos, acompanhar indicadores e integrar atendimento humano quando necessário.
