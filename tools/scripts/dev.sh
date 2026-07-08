#!/usr/bin/env bash
set -euo pipefail

if [ ! -d node_modules ]; then
  npm install
fi

if command -v docker >/dev/null 2>&1; then
  docker compose up -d postgres mongo kafka kafka-ui
fi

npx nx run-many --target=serve --projects=members-subgraph,stays-subgraph,rewards-subgraph,api-gateway,web --parallel=5
