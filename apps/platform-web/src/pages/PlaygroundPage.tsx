import { ChatPanel } from "../features/chat/ChatPanel";
import { PageHeader } from "../components/ui/PageHeader";
import { usePageTitle } from "../hooks/usePageTitle";

export function PlaygroundPage() {
  usePageTitle("Playground");
  return (
    <>
      <PageHeader eyebrow="Playground" title="Talk to David AI.">
        A testing surface for the portfolio assistant. It uses the demo provider until the lab has a trained model.
      </PageHeader>
      <section className="wrap" style={{ paddingBottom: 40 }}><ChatPanel /></section>
    </>
  );
}
