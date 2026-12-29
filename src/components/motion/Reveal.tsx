"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { type ReactNode } from "react";

interface RevealProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  /** Delay in seconds before the animation starts. */
  delay?: number;
  /** Vertical travel distance in px. */
  y?: number;
  /** Duration in seconds. */
  duration?: number;
  /** Only animate the first time the element enters the viewport. */
  once?: boolean;
}

/**
 * Fade + rise a block into view when it enters the viewport.
 * Great for page sections and cards.
 */
export default function Reveal({
  children,
  delay = 0,
  y = 16,
  duration = 0.5,
  once = true,
  ...props
}: RevealProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-40px" }}
      transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
