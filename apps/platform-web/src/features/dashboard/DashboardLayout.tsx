import { Boxes, Database, FlaskConical, Gauge, LayoutDashboard, Settings } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/experiments", label: "Experiments", icon: FlaskConical },
  { to: "/dashboard/datasets", label: "Datasets", icon: Database },
  { to: "/dashboard/evaluations", label: "Evaluations", icon: Gauge },
  { to: "/dashboard/models", label: "Model Registry", icon: Boxes },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardLayout() {
  return (
    <div className="wrap section" style={{ paddingTop: 32 }}>
      <div className="notice" role="note" style={{ marginBottom: 24 }}>
        <strong>Local development access.</strong> This dashboard has no real authentication yet. Do not expose it publicly. The
        sign in boundary lives in <code>features/dashboard/auth.ts</code> so a real provider can replace it.
      </div>
      <div className="dash">
        <nav className="dash-nav" aria-label="Dashboard">
          {ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}><Icon size={16} aria-hidden /> {label}</NavLink>
          ))}
        </nav>
        <div className="stack" style={{ ["--gap" as string]: "20px", minWidth: 0 }}><Outlet /></div>
      </div>
    </div>
  );
}
