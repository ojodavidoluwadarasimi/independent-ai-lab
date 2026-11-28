import { cn } from "../../utils/cn";

export function Badge({ kind, children }: { kind?: "planned" | "prototype" | "available" | "demo"; children: string }) {
  return <span className={cn("badge", kind)}>{children}</span>;
}
