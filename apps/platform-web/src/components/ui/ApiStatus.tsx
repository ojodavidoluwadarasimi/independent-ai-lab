import type { ReactNode } from "react";
import { Button } from "./Button";

export function ApiStatus({ loading, error, reload, children }: { loading: boolean; error: string | null; reload: () => void; children: ReactNode }) {
  if (loading) return <p role="status" aria-live="polite">Loading…</p>;
  if (error)
    return (
      <div className="error-row" role="alert">
        <span>{error}</span>
        <Button small onClick={reload}>Retry</Button>
      </div>
    );
  return <>{children}</>;
}
