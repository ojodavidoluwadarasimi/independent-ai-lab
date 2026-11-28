import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty" role="status">
      <strong style={{ color: "var(--text)" }}>{title}</strong>
      {children && <p style={{ marginTop: 6 }}>{children}</p>}
    </div>
  );
}
