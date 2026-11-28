import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/ui/PageHeader";
import { usePageTitle } from "../hooks/usePageTitle";

export function AboutPage() {
  usePageTitle("About");
  return (
    <>
      <PageHeader eyebrow="About" title="An independent platform, grown carefully.">
        The lab is its own project with its own identity. David AI is its first application, not the name of the platform or of the model.
      </PageHeader>
      <section className="wrap grid cols-2">
        <Card><h3>Why independent</h3><p style={{ marginTop: 8 }}>The goal is to understand and own every layer: data, tokenizer, model, training, evaluation and serving. That takes longer than calling a hosted model, and it teaches more.</p></Card>
        <Card><h3>Progressive scaling</h3><p style={{ marginTop: 8 }}>Start small and measurable. Each stage needs a written result before the next one begins. The roadmap is in <code>docs/development-roadmap.md</code>.</p></Card>
        <Card><h3>What this is not</h3><p style={{ marginTop: 8 }}>It is not a frontier model and does not pretend to compete with one. A small starter model cannot do that, and the site says so.</p></Card>
        <Card><h3>No hidden fallbacks</h3><p style={{ marginTop: 8 }}>The platform never silently calls another company's AI service. If a model is not ready, the interface says it is a demo.</p></Card>
      </section>
    </>
  );
}
