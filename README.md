# AI Triage Agent

Projeto de atendimento com WhatsApp, Omni, Genie, Agno Agent API, Tools API e Dashboard.

## Arquitetura

```text
WhatsApp
  -> Omni
  -> Genie
  -> Agno Agent API
  -> Tools API
  -> Dashboard
```

- `omni/`: canal WhatsApp e comandos de mensagem. Nao foi alterado.
- `genie/`: bridge/orquestrador. Nao foi alterado internamente.
- `agent/triage/AGENTS.md`: instrucao para o Genie chamar a Agno Agent API.
- `agno-agent-api/`: nova API Python com FastAPI, Agno, memoria local e tools.
- `tools-api/`: camada operacional esperada para tickets, interacoes, clientes e financeiro.
- `docs/`: arquitetura, setup e decisoes.

## Rodar

Tudo de uma vez no Windows PowerShell:

```powershell
.\scripts\start-all.ps1
```

Se o Omni mostrar uma API key nova, salve ela uma vez:

```powershell
.\scripts\save-omni-key.ps1 '<API_KEY_DO_OMNI>'
```

Quando o dashboard do Omni pedir a chave, recupere com:

```powershell
.\scripts\show-omni-key.ps1
```

Na primeira execucao em uma maquina sem Bun:

```powershell
.\scripts\start-all.ps1 -InstallBun
```

Tudo de uma vez no Linux/macOS:

```bash
bash scripts/start-all.sh
```

Tools API:

```bash
cd tools-api
npm run dev
```

Agno Agent API:

```bash
cd agno-agent-api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn src.main:app --reload --port 8000
```

No Windows PowerShell, ative a venv com:

```powershell
.\.venv\Scripts\Activate.ps1
```

## Testar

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

O banco local fica em `agno-agent-api/data/agno-agent.db`.

## Servicos do start-all

- Omni API: `http://localhost:8882`
- Omni UI: `http://localhost:5174`
- Genie serve: processo em background, endpoint de leitura normalmente em `http://localhost:19644`
- Agno Agent API: `http://localhost:8000`
- Tools API: `http://localhost:3001`
- Tools Dashboard: `http://localhost:5173`
