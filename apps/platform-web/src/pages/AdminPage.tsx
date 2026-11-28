import { AdminPortal } from "../features/admin/AdminPortal";
import { PageHeader } from "../components/ui/PageHeader";
import { usePageTitle } from "../hooks/usePageTitle";

export function AdminPage() {
  usePageTitle("Admin");
  return (
    <>
      <PageHeader eyebrow="Admin" title="Manage the lab without redeploying.">
        Add knowledge for David AI, publish it, and review conversations. Changes take effect immediately.
      </PageHeader>
      <section className="wrap" style={{ paddingBottom: 60 }}><AdminPortal /></section>
    </>
  );
}
