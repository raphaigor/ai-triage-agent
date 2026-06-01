# Setup Completo

Este documento descreve o processo completo para execução da solução utilizando Omni, Genie, WhatsApp, Tools API e Dashboard.

---

# Pré-requisitos

- Node.js 22+
- Bun
- Git
- Docker
- Docker Compose

* github.com/automagik-dev/genie
* github.com/automagik-dev/omni

---

# Estrutura Esperada

```text
ai-triage-agent/
├── agent/
├── genie/
├── omni/
└── tools-api/
```

---

# 1. Iniciar Omni

Entrar no diretório:

```bash
cd omni
```

Subir dependências:

```bash
make dev-services
```

Iniciar API:

```bash
make dev-api
```

Opcionalmente iniciar interface completa:

```bash
make dev
```

---

# 2. Verificar Instâncias WhatsApp

Listar instâncias:

```bash
bun run ./packages/cli/src/index.ts instances list
```

---

# 3. Criar Instância WhatsApp

Caso necessário:

```bash
bun run ./packages/cli/src/index.ts instances create \
  --name "AI_TRIAGE_WHATSAPP" \
  --channel whatsapp-baileys
```

---

# 4. Conectar WhatsApp

Gerar QR Code:

```bash
bun run ./packages/cli/src/index.ts instances qr <INSTANCE_ID>
```

Escanear utilizando o WhatsApp.

---

# 5. Criar Provider Genie

Criar provider:

```bash
bun run ./packages/cli/src/index.ts providers create \
  --name "genie-triage-provider" \
  --schema nats-genie
```

Validar:

```bash
bun run ./packages/cli/src/index.ts providers list
```

---

# 6. Criar Agent

Criar agente:

```bash
bun run ./packages/cli/src/index.ts agents create \
  --name "AI Triage Agent" \
  --provider omni-internal \
  --model genie-nats \
  --type assistant
```

Validar:

```bash
bun run ./packages/cli/src/index.ts agents list
```

---

# 7. Associar Agent à Instância

Atualizar instância:

```bash
bun run ./packages/cli/src/index.ts instances update \
  <INSTANCE_ID> \
  --agent-fk-id <AGENT_ID>
```

Validar:

```bash
bun run ./packages/cli/src/index.ts instances get <INSTANCE_ID>
```

---

# 8. Registrar Diretório no Genie

Entrar no Genie:

```bash
cd genie
```

Registrar agente:

```bash
bun run src/genie.ts dir add \
  "AI Triage Agent" \
  --dir ../agent/triage \
  --model sonnet \
  --permission-preset full \
  --global
```

Validar:

```bash
bun run src/genie.ts dir ls
```

---

# 9. Iniciar Genie

Executar:

```bash
GENIE_NATS_URL=nats://localhost:4222 \
bun run src/genie.ts serve start
```

Saída esperada:

```text
[omni-bridge] Connected to NATS
[omni-bridge] Listening on omni.message.>
Omni bridge started
```

---

# 10. Iniciar Tools API

Entrar na API:

```bash
cd tools-api
```

Instalar dependências:

```bash
npm install
```

Executar:

```bash
npm run dev
```

API disponível em:

```text
http://localhost:3001
```

---

# 11. Iniciar Dashboard

Entrar no dashboard:

```bash
cd tools-api/dashboard
```

Instalar dependências:

```bash
npm install
```

Executar:

```bash
npm run dev
```

Dashboard disponível em:

```text
http://localhost:5173
```

---

# 12. Testar Atendimento

Enviar uma mensagem para o WhatsApp conectado.

Exemplos:

```text
Quero saber da minha fatura
```

```text
Esse serviço é muito ruim, quero cancelar
```

```text
O sistema não abre
```

---

# Validação

Consultar tickets:

```bash
curl http://localhost:3001/tickets
```

Consultar interações:

```bash
curl http://localhost:3001/interactions
```

Visualizar dashboard:

```text
http://localhost:5173
```

---

# Observações

Para demonstrações remotas, Omni, Genie e Tools API devem permanecer em execução.

A persistência atual utiliza arquivo JSON para simplificar a execução local e avaliação técnica do projeto.
