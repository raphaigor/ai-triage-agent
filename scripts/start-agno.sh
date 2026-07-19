#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../agno-agent-api"

if [ ! -d ".venv" ]; then
  python -m venv .venv
fi

source .venv/bin/activate
pip install -r requirements.txt
uvicorn src.main:app --reload --port "${AGNO_AGENT_PORT:-8000}"
