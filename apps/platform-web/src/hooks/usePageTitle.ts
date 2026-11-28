import { useEffect } from "react";

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title ? `${title} · Independent AI Lab` : "Independent AI Lab";
  }, [title]);
}
