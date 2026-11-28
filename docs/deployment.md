# Deployment

Nothing is deployed by this repo. Suggested path when you are ready:

- **Web:** `npm run web:build` produces `apps/platform-web/dist`, a static site (Vercel, Netlify, any static host).
  Set `VITE_API_BASE_URL` at build time. The router uses hash free URLs, so configure a fallback to `index.html`
  (`vercel.json` is included).
- **API:** build `infrastructure/docker/Dockerfile.api`, set `AIL_CORS_ORIGINS` to the web origin, run behind HTTPS.
- **Secrets:** environment variables only.
- **Authentication:** the dashboard is currently a local development shell. Add real auth before exposing it.

## Admin token

Set `AIL_ADMIN_TOKEN` in the host's environment settings (not in files). Use HTTPS. The gateway stores data in SQLite by default, so attach a persistent disk or move to PostgreSQL before relying on stored conversations in production.
