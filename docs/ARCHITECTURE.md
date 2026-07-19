# Architecture

## Fluxo principal

```text
WhatsApp -> Omni -> Genie -> Agno Agent API -> Tools API -> Dashboard
```

## Responsabilidades

### Omni

Omni continua como camada de canal WhatsApp. Ele envia e recebe mensagens, mas nao decide regra de atendimento.

### Genie

Genie continua como bridge/orquestrador. O arquivo `agent/triage/AGENTS.md` instrui o agente a chamar `POST http://localhost:8000/agent/respond`, usar `responseMessage` com `omni say` e finalizar com `omni done`.

### Agno Agent API

Nova camada agentic em Python:

- exposta em `GET /health` e `POST /agent/respond`;
- mantem memoria por `chatId` em SQLite;
- registra conversas, mensagens, decisoes e tool calls;
- usa Agno quando ha modelo/chave configurados;
- possui fallback seguro quando nao ha chave disponivel;
- chama a Tools API como camada operacional.

### Tools API

Tools API e a camada operacional. Ela deve continuar expondo endpoints existentes como `/triage/process`, `/tickets`, `/interactions`, `/dashboard/summary` e, quando possivel, endpoints granulares para clientes, financeiro, tickets e interacoes.

### Dashboard

Dashboard permanece ligado a Tools API. A nova camada nao remove nem substitui o painel.

## Persistencia

SQLite local:

```text
agno-agent-api/data/agno-agent.db
```

Tabelas:

- `conversations`
- `messages`
- `decisions`
- `tool_calls`
