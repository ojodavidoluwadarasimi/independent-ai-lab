import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <BrowserRouter>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </BrowserRouter>
  );
}
