# David AI

David AI is the lab's **first application**: a portfolio assistant. It is not the name of the platform or of the model.

## What it is meant to do
- Introduce the portfolio owner and explain their work.
- Answer questions about projects and services from **approved portfolio notes only**.
- Help visitors reach the right section of the portfolio.
- Text first. Voice is a later capability.

## Current state
The chat interface lives in the platform web app (Playground page). It talks to `POST /api/v1/chat`, which today uses a
clearly labelled **keyword demo provider**. No trained model exists yet and the demo never calls an external AI service.

## Making it yours
Copy `app-config.example.json` to `app-config.json` and fill in the real owner name, services and links. Only put facts
there that you are happy for visitors to see. Wiring this file into the provider is a TODO (see `docs/api.md`).

Knowledge now comes from the admin portal (`/admin`) rather than code uploads.
