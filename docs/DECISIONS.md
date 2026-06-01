# Architectural Decisions

Este documento descreve as principais decisões arquiteturais adotadas durante o desenvolvimento do AI Triage Agent, bem como os trade-offs considerados durante a implementação.

---

# ADR-001 — Utilização de Omni e Genie

## Contexto

O desafio propõe a utilização do ecossistema Omni + Genie para integração entre WhatsApp e agentes de IA.

## Decisão

Utilizar Omni como camada de integração com WhatsApp e Genie como camada de orquestração dos agentes.

## Benefícios

- Redução do tempo de implementação
- Foco nas regras de negócio
- Menor complexidade de integração
- Melhor aderência ao objetivo do desafio

## Trade-off

A solução passa a depender da infraestrutura fornecida pelo Omni e Genie.

---

# ADR-002 — Endpoint Único de Processamento

## Contexto

O agente poderia realizar múltiplas chamadas para:

```text
/customers
/churn
/tickets
/interactions
/knowledge
```

para montar uma resposta.

## Decisão

Centralizar toda a lógica em um único endpoint:

```text
POST /triage/process
```

## Benefícios

- Menor acoplamento do agente
- Menor complexidade operacional
- Facilidade para manutenção
- Evolução centralizada

## Trade-off

A API assume mais responsabilidades.

Essa decisão foi considerada aceitável por se tratar de uma camada específica de orquestração.

---

# ADR-003 — Persistência em JSON

## Contexto

Era necessário registrar:

- tickets
- interações
- histórico

## Decisão

Utilizar persistência baseada em arquivo JSON.

## Benefícios

- Setup simples
- Sem dependências externas
- Facilidade de avaliação do projeto
- Execução imediata

## Trade-off

Não atende cenários de concorrência e escala.

## Evolução Planejada

Substituir por:

```text
PostgreSQL
```

ou

```text
MongoDB
```

dependendo dos requisitos de negócio.

---

# ADR-004 — Separação Agent / API / Dashboard

## Contexto

Uma alternativa seria concentrar toda a lógica diretamente no agente.

## Decisão

Separar responsabilidades em três camadas:

```text
Agent
↓
Tools API
↓
Dashboard
```

## Benefícios

- Baixo acoplamento
- Facilidade de testes
- Evolução independente
- Reutilização das APIs

## Trade-off

Maior número de componentes.

A decisão favorece manutenção e escalabilidade.

---

# ADR-005 — Persistência de Conversas

## Contexto

O desafio exigia visibilidade operacional dos atendimentos.

## Decisão

Persistir todas as interações entre cliente e agente.

## Benefícios

- Auditoria
- Histórico
- Rastreabilidade
- Dashboard operacional

## Trade-off

Maior volume de armazenamento.

O benefício operacional foi considerado superior ao custo.

---

# ADR-006 — Dashboard Operacional

## Contexto

O desafio poderia ser resolvido apenas com o agente respondendo no WhatsApp.

## Decisão

Adicionar um dashboard operacional.

## Benefícios

- Visibilidade dos atendimentos
- Monitoramento de tickets
- Alteração manual de status
- Observabilidade do agente

## Trade-off

Aumento do escopo da implementação.

A decisão foi tomada por aproximar a solução de um cenário real de Contact Center.

---

# ADR-007 — Vue 3 para Interface

## Contexto

Era necessário construir uma interface simples de acompanhamento.

## Decisão

Utilizar Vue 3 com Composition API.

## Benefícios

- Componentização
- Reutilização
- Organização por responsabilidade
- Facilidade de manutenção

## Estrutura adotada

```text
components/
composables/
services/
constants/
utils/
```

## Trade-off

Nenhum relevante para o contexto do projeto.

---

# ADR-008 — Regras Baseadas em Serviços

## Contexto

A lógica poderia ser implementada diretamente nas rotas.

## Decisão

Criar serviços específicos para cada responsabilidade:

```text
classification-service
customer-service
invoice-service
knowledge-service
churn-service
ticket-service
interaction-service
response-builder
```

## Benefícios

- Separação de responsabilidades
- Testabilidade
- Evolução independente

## Trade-off

Maior quantidade de arquivos.

Considerado aceitável devido ao ganho de organização.

---

# ADR-009 — Escalonamento Humano

## Contexto

Nem todo atendimento deve ser resolvido automaticamente.

## Decisão

Criar o status:

```text
human_intervention
```

## Benefícios

- Permite transição para atendimento humano
- Evita respostas inadequadas
- Mantém controle operacional

## Exemplos

- risco alto de churn
- cliente insatisfeito
- problema não resolvido após tentativa automática

---

# ADR-010 — Simulação de Sistemas Externos

## Contexto

O desafio não disponibiliza sistemas reais de CRM, Billing ou Ticketing.

## Decisão

Utilizar mocks internos para:

- clientes
- conhecimento
- faturas

## Benefícios

- Demonstração funcional
- Ambiente reproduzível
- Facilidade de setup

## Evolução Planejada

Substituir por integrações reais:

```text
CRM
ERP
Billing
Ticketing
```

---

# Considerações Finais

O objetivo principal desta arquitetura foi demonstrar a construção de um agente operacional orientado a IA, mantendo:

- separação de responsabilidades;
- simplicidade de execução;
- facilidade de avaliação;
- possibilidade de evolução para cenários produtivos.

A solução prioriza clareza arquitetural e capacidade de expansão em detrimento de otimizações prematuras.
