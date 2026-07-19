# Agno Agent API

API Python responsavel pela decisao agentic do atendimento.

## Endpoints

### `GET /health`

Resposta:

```json
{
  "status": "ok",
  "service": "agno-agent-api"
}
```

### `POST /agent/respond`

Payload:

```json
{
  "channel": "whatsapp",
  "chatId": "254025874313321@lid",
  "phone": "254025874313321@lid",
  "senderName": "Raphael Igor",
  "message": "Quero saber da minha fatura"
}
```

Resposta:

```json
{
  "processed": true,
  "chatId": "254025874313321@lid",
  "responseMessage": "Raphael, encontrei sua solicitacao de fatura...",
  "decision": {
    "intent": "cobranca",
    "sentiment": "neutro",
    "urgency": "medium",
    "nextAction": "offer_payment_link",
    "requiresHuman": false
  },
  "toolCalls": []
}
```

## Como rodar

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn src.main:app --reload --port 8000
```

## Configuracao

Use `.env.example` como referencia:

```bash
TOOLS_API_URL=http://localhost:3001
AGNO_AGENT_PORT=8000
AGNO_MODEL_PROVIDER=openai
AGNO_MODEL_ID=gpt-4o-mini
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
```

Sem chave de modelo, a API continua respondendo com fallback seguro e registra as decisoes no SQLite.

## Banco local

Arquivo:

```text
data/agno-agent.db
```

Tabelas:

- `conversations`
- `messages`
- `decisions`
- `tool_calls`
