#!/usr/bin/env bash
set -euo pipefail

TOOLS_API_URL="${TOOLS_API_URL:-http://localhost:3001}"
AGNO_AGENT_URL="${AGNO_AGENT_URL:-http://localhost:8000}"

echo "Tools API:"
curl -fsS "$TOOLS_API_URL/health"
echo
echo "Agno Agent API:"
curl -fsS "$AGNO_AGENT_URL/health"
echo
