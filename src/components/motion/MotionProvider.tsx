"use client";

import { MotionConfig } from "motion/react";
import { type ReactNode } from "react";

/**
 * Global motion configuration.
 * `reducedMotion="user"` makes every motion component honour the OS
 * "reduce motion" setting automatically.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </MotionConfig>
  );
}
