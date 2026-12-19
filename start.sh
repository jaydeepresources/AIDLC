#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
PORT="${PORT:-8000}"

if [[ ! -d "$FRONTEND_DIR/dist" ]] || [[ "${1:-}" == "--build" ]]; then
  echo "Building frontend static assets..."
  npm --prefix "$FRONTEND_DIR" run build
fi

echo "Starting Corporate Certification Tracker on http://localhost:${PORT} ..."
cd "$BACKEND_DIR"
exec "$BACKEND_DIR/.venv/bin/uvicorn" app.main:app --host 0.0.0.0 --port "$PORT" --reload
