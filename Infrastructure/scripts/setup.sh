#!/usr/bin/env bash
# One-shot local setup. Run from the repository root: bash infrastructure/scripts/setup.sh
set -euo pipefail
python3 -m venv .venv
. .venv/bin/activate
pip install -e ".[dev]"
echo "Optional model research tools: pip install -e '.[ml]'"
npm run web:install
[ -f .env ] || cp .env.example .env
echo "Setup finished. Start the API: npm run api:dev   Start the web app: npm run web:dev"
