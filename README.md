# Independent AI Lab

An independent AI research platform that grows from a small experimental language model toward a more capable
general purpose system, one measured step at a time. It is honest about its stage: **no trained model exists yet**.

**David AI** is the first assistant built on the platform (a portfolio assistant). It is an application, not the
platform's name and not the model.

## What is in the box
| Part | Where | State |
| --- | --- | --- |
| Public site: Home, Research, Models, Playground, Background Studio, Docs, About | `apps/platform-web` | Implemented |
| Dashboard shell (Overview, Experiments, Datasets, Evaluations, Model Registry, Settings) | `apps/platform-web` | Implemented, local development access only |
| Chat Playground with David AI | web + `services/api-gateway` | Works with a labelled **demo** provider |
| Background Studio (palette from an image, procedural CSS and SVG backgrounds, export) | `apps/platform-web` | Implemented, runs in the browser |
| FastAPI gateway with SQLite stored conversations | `services/api-gateway` | Implemented |
| Decoder only Transformer, tokenizer, sampling | `core` | Implemented, tested |
| Training skeleton with guardrails | `training` | Smoke test only |
| Dataset registry, benchmark interfaces | `datasets`, `benchmarks` | Schemas and interfaces |

## Prerequisites
Python 3.10+, Node 20+ (22 recommended). PyTorch is only needed for the model code and its tests.

## Quick start
```bash
# 1. backend
python -m venv .venv && source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
pip install torch                                        # model tests and training (CPU is fine)
cp .env.example .env
python -m uvicorn app.main:app --reload --app-dir services/api-gateway --port 8000

# 2. frontend (new terminal)
cd apps/platform-web
npm install
npm run dev                                              # http://localhost:5173
```
Root shortcuts: `npm run api:dev`, `npm run web:dev`, `npm run check`, `npm run smoke:model`.

## Tests
```bash
python -m pytest                      # gateway, tokenizer, transformer, training, datasets, benchmarks
cd apps/platform-web && npm run typecheck && npm run lint && npm run test && npm run build
```

## Limits to keep in mind
- The Playground answers with a keyword **demo**. It says so in the UI and in the API response.
- No model weights, datasets, benchmark scores or user numbers are included, and none are invented.
- Stored conversations are separated per browser by an anonymous id, which is **not authentication**.
- The dashboard has **no real authentication**. Do not expose it publicly as is.
- Real pretraining needs licensed data, GPU compute and a scaling plan (`docs/model-research.md`).

## Next steps
See `docs/development-roadmap.md`. Documentation index: `docs/`.

## Licence
MIT.

## Admin portal and knowledge base

Open `/admin` in the web app and sign in with the password set as `AIL_ADMIN_TOKEN` on the server. Add, edit, publish or import `.txt` and `.md` knowledge entries each week without redeploying. Never put the password in code or commit it. `infrastructure/supabase/schema.sql` holds the PostgreSQL schema for a future move to Supabase; the gateway currently uses SQLite, and a Postgres repository is not yet implemented.
