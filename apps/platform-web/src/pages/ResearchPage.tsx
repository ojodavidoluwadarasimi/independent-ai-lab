import { ApiStatus } from "../components/ui/ApiStatus";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useApi } from "../hooks/useApi";
import { usePageTitle } from "../hooks/usePageTitle";
import { api } from "../services/api";

const AREAS = [
  { t: "Architecture", d: "A small decoder only Transformer with rotary positions and causal attention, kept readable on purpose." },
  { t: "Tokenization", d: "Byte level baseline today. A trained subword tokenizer is the next measured comparison." },
  { t: "Data", d: "Licensed, documented, filtered and deduplicated data with evaluation sets kept out of training." },
  { t: "Training", d: "Seeded, config driven next token training with guardrails against accidental large runs." },
  { t: "Evaluation", d: "Held out benchmarks with regression tracking. Development tests are kept separate from capability claims." },
  { t: "Inference", d: "A provider interface so the lab's own model can replace the demo without changing the app." },
];

export function ResearchPage() {
  usePageTitle("Research");
  const ex = useApi(api.experiments);
  return (
    <>
      <PageHeader eyebrow="Research" title="What we are working on, and what is not done.">
        Research areas and experiments. No results are shown unless they were really measured.
      </PageHeader>
      <section className="wrap grid cols-3">
        {AREAS.map((a) => <Card key={a.t} hover><h3>{a.t}</h3><p>{a.d}</p></Card>)}
      </section>
      <section className="wrap section">
        <h2>Experiments</h2>
        <div style={{ marginTop: 20 }}>
          <ApiStatus loading={ex.loading} error={ex.error} reload={ex.reload}>
            <div className="grid cols-2">
              {ex.data?.map((e) => (
                <Card key={e.id}>
                  <Badge kind={e.status}>{e.status}</Badge>
                  <h3 style={{ marginTop: 12 }}>{e.title}</h3>
                  <p>{e.question}</p>
                  <p style={{ marginTop: 10, color: "var(--text-faint)" }}>{e.result ?? "No result recorded yet."}</p>
                </Card>
              ))}
            </div>
          </ApiStatus>
        </div>
      </section>
    </>
  );
}
