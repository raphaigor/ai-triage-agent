# Setup

## Variaveis de ambiente

Copie `agno-agent-api/.env.example` para `agno-agent-api/.env` se quiser configurar localmente.

```bash
TOOLS_API_URL=http://localhost:3001
AGNO_AGENT_PORT=8000
AGNO_MODEL_PROVIDER=openai
AGNO_MODEL_ID=gpt-4o-mini
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
```

Nao commite `.env`.

## Tools API

Para subir tudo de uma vez no Windows PowerShell:

```powershell
.\scripts\start-all.ps1
```

Se o Bun ainda nao estiver instalado:

```powershell
.\scripts\start-all.ps1 -InstallBun
```

Para subir tudo de uma vez no Linux/macOS:

```bash
bash scripts/start-all.sh
```

O script inicia o que estiver disponivel no workspace: Omni API, Omni UI, NATS, Genie serve, Tools API, Tools Dashboard e Agno Agent API.

### Chave da API do Omni

O Omni mostra a API key apenas uma vez quando ela e criada. Guarde essa chave localmente, fora do git:

```powershell
.\scripts\save-omni-key.ps1 '<API_KEY_DO_OMNI>'
```

Quando o dashboard do Omni pedir a chave, recupere com:

```powershell
.\scripts\show-omni-key.ps1
```

O `start-all.ps1` tambem avisa se existe uma chave salva em `.local\omni-api-key.txt`.

```bash
cd tools-api
npm run dev
```

Endpoints esperados:

- `GET /health`
- `GET /tickets`
- `GET /interactions`
- `GET /conversations/:chatId`
- `GET /dashboard/summary`
- `PATCH /tickets/:id/status`
- `POST /triage/process`

Endpoints granulares recomendados para tools:

- `GET /customers/by-phone/:phone`
- `GET /financial/latest-invoice/:customerId`
- `POST /tickets`
- `PATCH /tickets/:id/status`
- `POST /interactions`

## Agno Agent API

```bash
cd agno-agent-api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn src.main:app --reload --port 8000
```

Windows PowerShell:

```powershell
cd agno-agent-api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn src.main:app --reload --port 8000
```

## Dashboard

Mantenha o fluxo atual do dashboard em `tools-api/dashboard/`. A nova Agno Agent API nao substitui o dashboard.

## Genie

Use `agent/triage/AGENTS.md` como instrucao do agente. O bridge deve chamar `POST http://localhost:8000/agent/respond`, enviar `channel`, `chatId`, `phone`, `senderName` e `message`, depois responder com `omni say` e finalizar com `omni done`.

## Teste via curl

```bash
curl http://localhost:8000/health
```

```bash
curl -X POST http://localhost:8000/agent/respond \
  -H "Content-Type: application/json" \
  -d '{
    "channel": "whatsapp",
    "chatId": "chat-demo-001",
    "phone": "863305228501",
    "senderName": "Raphael Igor",
    "message": "Quero saber da minha fatura"
  }'
```

## Teste via WhatsApp

1. Suba a Tools API.
2. Suba a Agno Agent API.
3. Garanta que o Genie esta usando `agent/triage/AGENTS.md`.
4. Envie uma mensagem no WhatsApp, por exemplo: `Quero saber da minha fatura`.
5. Confirme que a resposta foi enviada via `omni say` e que o turno foi encerrado com `omni done`.
