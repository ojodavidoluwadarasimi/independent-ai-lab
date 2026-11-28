import { ButtonLink } from "../components/ui/Button";
import { PageHeader } from "../components/ui/PageHeader";
import { usePageTitle } from "../hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("Not found");
  return (
    <>
      <PageHeader eyebrow="404" title="That page does not exist." />
      <div className="wrap" style={{ paddingBottom: 60 }}><ButtonLink to="/" variant="primary">Back to home</ButtonLink></div>
    </>
  );
}
