import { ApiStatus } from "../components/ui/ApiStatus";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { useApi } from "../hooks/useApi";
import { usePageTitle } from "../hooks/usePageTitle";
import { api } from "../services/api";

export function ModelsPage() {
  usePageTitle("Models");
  const models = useApi(api.models);
  return (
    <>
      <PageHeader eyebrow="Models" title="Model experiments and their real status.">
        Each model is marked planned, prototype or available. Right now nothing is available: the lab has not trained a model yet.
      </PageHeader>
      <section className="wrap">
        <ApiStatus loading={models.loading} error={models.error} reload={models.reload}>
          <div className="grid cols-2">
            {models.data?.map((m) => (
              <Card key={m.id} hover>
                <Badge kind={m.status}>{m.status}</Badge>
                <h3 style={{ marginTop: 12 }}>{m.name}</h3>
                <p>{m.description}</p>
                {m.parameters && <p style={{ marginTop: 10 }}>Size: {m.parameters}</p>}
                {m.notes && <p style={{ marginTop: 6, color: "var(--text-faint)" }}>{m.notes}</p>}
              </Card>
            ))}
          </div>
        </ApiStatus>
      </section>
    </>
  );
}
