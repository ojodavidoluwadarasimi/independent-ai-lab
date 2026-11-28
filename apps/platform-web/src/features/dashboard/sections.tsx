import { Badge } from "../../components/ui/Badge";
import { ApiStatus } from "../../components/ui/ApiStatus";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ButtonLink } from "../../components/ui/Button";
import { useApi } from "../../hooks/useApi";
import { api } from "../../services/api";
import { getSession } from "./auth";

export function Overview() {
  const health = useApi(api.health);
  const models = useApi(api.models);
  return (
    <>
      <h2>Overview</h2>
      <div className="grid cols-3">
        <Card><span className="eyebrow">API</span><h3 style={{ marginTop: 10 }}>{health.error ? "Unreachable" : health.loading ? "Checking…" : "Online"}</h3><p>{health.error ?? `Chat provider: ${health.data?.chat_provider}`}</p></Card>
        <Card><span className="eyebrow">Models</span><h3 style={{ marginTop: 10 }}>{models.data ? models.data.length : "…"}</h3><p>Registered entries. None is trained.</p></Card>
        <Card><span className="eyebrow">Session</span><h3 style={{ marginTop: 10 }}>{getSession().mode}</h3><p>No real authentication.</p></Card>
      </div>
      <Card>
        <h3>Work areas</h3>
        <div className="row" style={{ marginTop: 14 }}>
          <ButtonLink to="/dashboard/experiments" small>Experiments</ButtonLink>
          <ButtonLink to="/dashboard/datasets" small>Datasets</ButtonLink>
          <ButtonLink to="/dashboard/evaluations" small>Evaluations</ButtonLink>
          <ButtonLink to="/dashboard/models" small>Model registry</ButtonLink>
        </div>
      </Card>
    </>
  );
}

export function Experiments() {
  const ex = useApi(api.experiments);
  return (
    <>
      <h2>Experiments</h2>
      <ApiStatus loading={ex.loading} error={ex.error} reload={ex.reload}>
        {ex.data && ex.data.length > 0 ? (
          <div className="table-wrap"><table className="table"><thead><tr><th>Experiment</th><th>Status</th><th>Question</th><th>Result</th></tr></thead><tbody>
            {ex.data.map((e) => <tr key={e.id}><td>{e.title}</td><td><Badge kind={e.status}>{e.status}</Badge></td><td>{e.question}</td><td>{e.result ?? "No result recorded"}</td></tr>)}
          </tbody></table></div>
        ) : <EmptyState title="No experiments yet" />}
      </ApiStatus>
    </>
  );
}

export function Datasets() {
  return (
    <>
      <h2>Datasets</h2>
      <p>The registry records provenance and licence for every dataset. Entries come from <code>datasets/registry</code>; the web app does not read them yet.</p>
      <EmptyState title="No datasets registered">Add an entry using the schema in <code>datasets/registry/dataset.schema.json</code>.</EmptyState>
      <Card>
        <h3>Fields every entry carries</h3>
        <p style={{ marginTop: 8 }}>source, licence, collection date, language, filtering status, provenance, personal data flag.</p>
        <div className="table-wrap" style={{ marginTop: 14 }}><table className="table"><thead><tr><th>Example record (illustrative only)</th><th>Licence</th><th>Filtering</th></tr></thead>
          <tbody><tr><td>EXAMPLE. Not a real dataset</td><td>n/a</td><td>unfiltered</td></tr></tbody></table></div>
      </Card>
    </>
  );
}

export function Evaluations() {
  return (
    <>
      <h2>Evaluations</h2>
      <EmptyState title="No benchmark runs">Results appear here only after a real model is evaluated on held out data. No scores are shown or invented.</EmptyState>
      <Card><h3>How runs will be stored</h3><p style={{ marginTop: 8 }}>Each run has a benchmark id, model id, metric, value and example count (<code>benchmarks/runners/base.py</code>). Regression comparison reports improved, regressed or unchanged.</p></Card>
    </>
  );
}

export function ModelRegistry() {
  const models = useApi(api.models);
  return (
    <>
      <h2>Model Registry</h2>
      <ApiStatus loading={models.loading} error={models.error} reload={models.reload}>
        {models.data && models.data.length ? (
          <div className="table-wrap"><table className="table"><thead><tr><th>Model</th><th>Status</th><th>Parameters</th><th>Notes</th></tr></thead><tbody>
            {models.data.map((m) => <tr key={m.id}><td>{m.name}</td><td><Badge kind={m.status}>{m.status}</Badge></td><td>{m.parameters ?? "not set"}</td><td>{m.notes ?? m.description}</td></tr>)}
          </tbody></table></div>
        ) : <EmptyState title="No models registered" />}
      </ApiStatus>
    </>
  );
}

export function SettingsPanel() {
  return (
    <>
      <h2>Settings</h2>
      <Card>
        <h3>Configuration</h3>
        <p style={{ marginTop: 8 }}>Settings come from environment variables, not from this screen. See <code>.env.example</code>.</p>
        <p style={{ marginTop: 8 }}>API base URL in this build: <code>{import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000"}</code></p>
      </Card>
      <Card><h3>Local data</h3><p style={{ marginTop: 8 }}>Playground conversations are stored in this browser only.</p></Card>
    </>
  );
}
