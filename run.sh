#!/usr/bin/env bash
set -e

cd "$(dirname "$0")"

set -a; source control/.env; set +a

if [ ! -d sidecar/node_modules ]; then
  echo "[run] installing sidecar deps…"
  (cd sidecar && npm install)
fi

if ! python3 -c "import telegram" 2>/dev/null; then
  echo "[run] installing bot deps…"
  pip install -r control/requirements.txt
fi

echo "[run] starting sidecar…"
node sidecar/sidecar.js &
SIDECAR_PID=$!
trap "kill $SIDECAR_PID 2>/dev/null || true" EXIT

sleep 2

echo "[run] starting telegram bot…"
cd control && python3 bot.py
