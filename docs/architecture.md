# Architecture

The lab is a monorepo of separate but connected systems.

```
apps/platform-web      React + TypeScript site, dashboard, playground, Background Studio
apps/david-ai          First assistant (config and notes)
services/api-gateway   FastAPI: health, models, experiments, chat
core/                  tokenizer, transformer, generation, model config (PyTorch, no web code)
training/              next-token training skeleton with guardrails
datasets/              dataset registry schema and rules
benchmarks/            evaluation schema and runner interfaces
research/              experiments and notes
infrastructure/        docker files and scripts
```

## Boundaries
- The **web app** only talks to the gateway over HTTP (`VITE_API_BASE_URL`). It never imports Python code.
- The **gateway** does not import PyTorch. It depends on a `ChatProvider` interface, so a real inference server can be
  added without touching routes or the UI.
- **core** has no knowledge of the web or the gateway. **training** and **benchmarks** depend on core, never the reverse.
- Configuration is by environment variable (`.env.example`). No secrets are committed.

## Request flow (chat)
Browser, `POST /api/v1/chat`, router, `run_chat`, provider from `AIL_CHAT_PROVIDER`, response including
`provider.is_trained_model` so the UI can always say what produced a reply.

## Background Studio
Fully client side. Images are read with `FileReader`, drawn to a small canvas, palette extracted with median cut style
bucketing, and a background composed from CSS gradients and SVG. Nothing is uploaded.
