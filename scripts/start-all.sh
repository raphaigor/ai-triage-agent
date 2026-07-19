#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AGNO_PORT="${AGNO_AGENT_PORT:-8000}"
TOOLS_PORT="${TOOLS_PORT:-3001}"
DASHBOARD_PORT="${DASHBOARD_PORT:-5173}"
LOGS_DIR="$ROOT/logs"
PID_DIR="$ROOT/.pids"

mkdir -p "$LOGS_DIR" "$PID_DIR"

health() {
  curl -fsS "$1" >/dev/null 2>&1
}

wait_health() {
  local name="$1"
  local url="$2"
  local seconds="${3:-30}"
  echo "Waiting for $name at $url ..."
  for _ in $(seq 1 "$seconds"); do
    if health "$url"; then
      echo "$name is healthy: $url"
      return 0
    fi
    sleep 1
  done
  echo "$name did not become healthy in ${seconds}s: $url"
  return 1
}

start_bg() {
  local name="$1"
  local dir="$2"
  local log="$3"
  shift 3
  echo "Starting $name ..."
  echo "Log: $LOGS_DIR/$log"
  (cd "$dir" && "$@" >"$LOGS_DIR/$log" 2>&1 & echo $! >"$PID_DIR/$name.pid")
}

echo "==> AI Triage Agent startup"
echo "Root: $ROOT"

if [ -d "$ROOT/tools-api" ]; then
  echo "==> Tools API"
  if ! health "http://localhost:$TOOLS_PORT/health"; then
    start_bg "tools-api" "$ROOT/tools-api" "tools-api.log" npm run dev
  else
    echo "Tools API already healthy on port $TOOLS_PORT"
  fi
else
  echo "==> Tools API"
  echo "Skipping Tools API: folder not found at $ROOT/tools-api"
fi

if [ -d "$ROOT/tools-api/dashboard" ]; then
  echo "==> Dashboard"
  if ! health "http://localhost:$DASHBOARD_PORT"; then
    start_bg "dashboard" "$ROOT/tools-api/dashboard" "dashboard.log" npm run dev -- --host 0.0.0.0 --port "$DASHBOARD_PORT"
  else
    echo "Dashboard already responding on port $DASHBOARD_PORT"
  fi
else
  echo "==> Dashboard"
  echo "Skipping Dashboard: folder not found at $ROOT/tools-api/dashboard"
fi

echo "==> Agno Agent API"
cd "$ROOT/agno-agent-api"
if [ ! -d ".venv" ]; then
  python -m venv .venv
fi
source .venv/bin/activate
python - <<'PY' || pip install -r requirements.txt
import agno, fastapi, httpx, uvicorn
PY

if ! health "http://localhost:$AGNO_PORT/health"; then
  start_bg "agno-agent-api" "$ROOT/agno-agent-api" "agno-agent-api.log" python -m uvicorn src.main:app --host 0.0.0.0 --port "$AGNO_PORT"
else
  echo "Agno Agent API already healthy on port $AGNO_PORT"
fi

echo "==> Health checks"
if [ -d "$ROOT/tools-api" ]; then
  wait_health "Tools API" "http://localhost:$TOOLS_PORT/health" || true
fi
wait_health "Agno Agent API" "http://localhost:$AGNO_PORT/health" || true
if [ -d "$ROOT/tools-api/dashboard" ]; then
  wait_health "Dashboard" "http://localhost:$DASHBOARD_PORT" || true
fi

echo "==> Ready"
echo "Agno Agent API: http://localhost:$AGNO_PORT"
[ -d "$ROOT/tools-api" ] && echo "Tools API: http://localhost:$TOOLS_PORT"
[ -d "$ROOT/tools-api/dashboard" ] && echo "Dashboard: http://localhost:$DASHBOARD_PORT"
echo "Logs: $LOGS_DIR"
