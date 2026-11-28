import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";

export function Card({ hover, className, ...rest }: HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return <div className={cn("card", hover && "hover", className)} {...rest} />;
}
