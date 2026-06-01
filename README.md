# AI Triage Agent

Agente operacional de atendimento para Contact Center via WhatsApp utilizando Omni + Genie + Tools API.

A solução automatiza a triagem de atendimentos, classificação de intenções, análise de risco de churn, gestão de tickets e acompanhamento operacional através de um dashboard em tempo real.

---

# Dashboard Operacional

<p align="center">
  <img src="./docs/images/dash_tickets.jpg" alt="Dashboard Operacional" width="1000">
</p>

Monitoramento de tickets, interações, riscos, status operacionais e histórico dos atendimentos.

---

# Detalhes do Atendimento

<p align="center">
  <img src="./docs/images/detail_ticket.jpg" alt="Detalhes do Atendimento" width="1000">
</p>

Visualização completa do ticket, histórico da conversa e ações operacionais para acompanhamento humano.

---

# Arquitetura da Solução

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
Dashboard Operacional
```

---

# Diferenciais Implementados

- Classificação automática de intenções
- Análise de sentimento
- Avaliação de risco de churn
- Persistência de tickets
- Persistência de interações
- Histórico completo de conversas
- Escalonamento para atendimento humano
- Dashboard operacional em tempo real
- Endpoint único de orquestração
- Arquitetura componentizada
- Separação clara entre Agent, API e Dashboard

---

# Objetivo

Demonstrar a utilização de agentes de IA integrados ao WhatsApp para automatizar processos operacionais de atendimento, reduzindo esforço manual e aumentando a visibilidade operacional dos atendimentos.

O agente é capaz de:

- Classificar intenções automaticamente
- Identificar sentimento da mensagem
- Avaliar risco de churn
- Consultar dados do cliente
- Consultar informações financeiras
- Criar e atualizar tickets
- Registrar histórico de conversas
- Escalar atendimentos para humanos quando necessário
- Encerrar atendimentos automaticamente quando resolvidos

---

# Fluxos Implementados

## Financeiro

Exemplo:

```text
Quero saber da minha fatura
```

Fluxo:

- Identificação do cliente
- Consulta financeira
- Registro da interação
- Resposta automática

---

## Cancelamento

Exemplo:

```text
Quero cancelar meu plano
```

Fluxo:

- Identificação da intenção
- Avaliação de churn
- Criação ou atualização de ticket
- Escalonamento quando necessário

---

## Suporte Técnico

Exemplo:

```text
O sistema não abre
```

Fluxo:

- Classificação da solicitação
- Criação do ticket
- Sugestão de procedimentos básicos
- Acompanhamento da resolução

---

## Resolução

Exemplo:

```text
Voltou a funcionar
```

Fluxo:

- Atualização do ticket
- Registro da resolução
- Encerramento automático

---

# Tecnologias Utilizadas

## Backend

- Node.js
- Express
- JavaScript ES Modules

## Frontend

- Vue 3
- Vite
- Composition API

## IA e Mensageria

- Omni
- Genie
- WhatsApp

---

# Estrutura do Projeto

```text
agent/
└── triage/

tools-api/
├── dashboard/
├── src/
│   ├── routes/
│   ├── services/
│   ├── data/
│   └── data-mocks/

docs/
├── ARCHITECTURE.md
├── DECISIONS.md
├── dash_tickets.jpg
└── detail_ticket.jpg
```

---

# Documentação Complementar

A documentação foi separada por responsabilidade para facilitar a avaliação técnica.

| Documento       | Descrição                                 | Acesso                                |
| --------------- | ----------------------------------------- | ------------------------------------- |
| README.md       | Visão geral da solução                    |                                       |
| SETUP.md        | Setup completo Omni + Genie + WhatsApp    | 🔗 [Visualizar](docs/SETUP.md)        |
| ARCHITECTURE.md | Arquitetura detalhada e fluxo operacional | 🔗 [Visualizar](docs/ARCHITECTURE.md) |
| DECISIONS.md    | Decisões arquiteturais e trade-offs       | 🔗 [Visualizar](docs/DECISIONS.md)    |

---

# Como Executar

## 1. Clonar o repositório

```bash
git clone <repositorio>
cd ai-triage-agent
```

---

## 2. Instalar dependências da Tools API

```bash
cd tools-api
npm install
```

---

## 3. Executar Backend

```bash
npm run dev
```

Backend disponível em:

```text
http://localhost:3001
```

---

## 4. Executar Dashboard

```bash
cd tools-api/dashboard
npm install
npm run dev
```

Dashboard disponível em:

```text
http://localhost:5173
```

---

# Integração com Omni e Genie

O projeto foi desenvolvido utilizando Omni e Genie como camada de integração e orquestração.

O agente utiliza um endpoint único:

```text
POST /triage/process
```

Responsável por:

- identificar cliente
- classificar intenção
- analisar sentimento
- consultar informações financeiras
- avaliar churn
- criar ou atualizar tickets
- registrar interações
- construir a resposta final ao cliente

---

# Demonstração

Um vídeo demonstrando o funcionamento completo acompanha esta entrega.

Fluxos apresentados:

- Consulta de fatura
- Cancelamento
- Suporte técnico
- Escalonamento para atendimento humano
- Resolução automática
- Atualização em tempo real do Dashboard

---

# Possíveis Evoluções

- Persistência em PostgreSQL
- Integração com CRM
- Integração com sistemas de Billing
- Resumos automáticos via LLM
- Métricas de SLA
- Tempo médio de atendimento
- Tempo médio de resolução
- Dashboards analíticos

---

---

---

# Autor

**Raphael Igor**

- E-mail: raphaigor@gmail.com
- WhatsApp: (34) 98810-8000
