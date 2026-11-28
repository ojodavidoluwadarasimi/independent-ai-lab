import { BackgroundStudio } from "../features/background-studio/BackgroundStudio";
import { PageHeader } from "../components/ui/PageHeader";
import { usePageTitle } from "../hooks/usePageTitle";

export function BackgroundStudioPage() {
  usePageTitle("Background Studio");
  return (
    <>
      <PageHeader eyebrow="Background Studio" title="Turn a reference image into a new background.">
        Upload or paste an image that shows the colours or mood you like. The studio extracts a palette and composes a fresh background from gradients and SVG, entirely in your browser.
      </PageHeader>
      <section className="wrap" style={{ paddingBottom: 40 }}><BackgroundStudio /></section>
    </>
  );
}
