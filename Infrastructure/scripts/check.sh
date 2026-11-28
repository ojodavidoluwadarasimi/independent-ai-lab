#!/usr/bin/env bash
# Run every check. Needs PyTorch for the model tests.
set -euo pipefail
python -m pytest
npm run web:check
npm run web:build
