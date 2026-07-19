# Decisions

## ADR 001: Inserir Agno Agent API entre Genie e Tools API

Status: aceito.

Contexto: a Tools API concentrava classificacao, sentimento, tickets e resposta em regras deterministicas. O feedback tecnico foi preservar a arquitetura, mas tornar o nucleo de IA mais agentic.

Decisao: criar `agno-agent-api/` como uma API Python separada. Genie chama essa API, e a API chama a Tools API como tools externas.

Consequencias:

- Omni e Genie nao precisam de alteracoes internas.
- A Tools API permanece compativel e operacional.
- A memoria por `chatId` fica persistida localmente em SQLite.
- O agente pode evoluir prompts, tools e modelos sem acoplar regra de negocio ao bridge.

## ADR 002: SQLite para memoria local inicial

Status: aceito.

SQLite atende o escopo local e reduz dependencias operacionais. As tabelas foram desenhadas para registrar historico conversacional, decisoes e chamadas de tools.

## ADR 003: Fallback quando nao houver chave de modelo

Status: aceito.

O ambiente de desenvolvimento pode nao ter `OPENAI_API_KEY` ou `ANTHROPIC_API_KEY`. A API nao deve quebrar nesses casos; ela responde com decisao contextual basica, registra tudo no banco e continua chamando tools quando aplicavel.
