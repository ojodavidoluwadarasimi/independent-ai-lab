import { DashboardLayout } from "../features/dashboard/DashboardLayout";
import { usePageTitle } from "../hooks/usePageTitle";

export function DashboardPage() {
  usePageTitle("Dashboard");
  return <DashboardLayout />;
}
