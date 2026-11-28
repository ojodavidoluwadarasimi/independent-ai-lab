import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { usePageTitle } from "../hooks/usePageTitle";

export function DocumentationPage() {
  usePageTitle("Documentation");
  return (
    <>
      <PageHeader eyebrow="Documentation" title="Set up, architecture and API.">The full documents live in the repository's <code>docs/</code> folder. This page is the short version.</PageHeader>
      <section className="wrap grid cols-2">
        <Card className="stack">
          <h3>Setup</h3>
          <pre>{`pip install -e ".[dev]"
python -m uvicorn app.main:app --app-dir services/api-gateway --port 8000

cd apps/platform-web
npm install && npm run dev`}</pre>
        </Card>
        <Card className="stack">
          <h3>API</h3>
          <p>Interactive documentation is served by the backend at <code>/docs</code>.</p>
          <pre>{`GET  /health
GET  /api/v1/models
GET  /api/v1/experiments
POST /api/v1/chat`}</pre>
        </Card>
        <Card className="stack">
          <h3>Architecture</h3>
          <p>The web app talks to the gateway over HTTP. The gateway depends on a provider interface. Model code, training, datasets and benchmarks are separate folders with one way dependencies. See <code>docs/architecture.md</code>.</p>
        </Card>
        <Card className="stack">
          <h3>Research notes</h3>
          <p>What exists, what does not, and what real training needs: <code>docs/model-research.md</code> and <code>docs/data-governance.md</code>.</p>
        </Card>
        <Card className="stack">
          <h3>Provider adapter contract</h3>
          <p>A future in house model plugs in by implementing <code>ChatProvider</code> and reporting <code>is_trained_model</code> truthfully. See <code>docs/api.md</code>.</p>
        </Card>
        <Card className="stack">
          <h3>Image generation extension point</h3>
          <p>Background Studio is procedural today. A generated image backend would sit behind the same interface. It is <strong>not</strong> implemented and is not claimed.</p>
        </Card>
      </section>
    </>
  );
}
