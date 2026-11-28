import { motion } from "motion/react";
import type { ReactNode } from "react";

/** Gentle fade and rise on mount (not scroll triggered, so content never stays hidden). Motion respects prefers-reduced-motion through MotionConfig in the app providers. */
export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
