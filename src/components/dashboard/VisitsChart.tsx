"use client";

import { motion } from "motion/react";
import type { WeekPoint } from "@/lib/dashboard";

interface VisitsChartProps {
  points: WeekPoint[];
}

/**
 * Glass Studio visits chart: pill-shaped bars with a mint→forest gradient
 * (#5aa992 → #14574a). The peak day (and every tied peak) uses the brighter
 * mint gradient so the high point reads at a glance. Track background is the
 * soft glass white so the pills sit on the card like frosted tubes.
 */
export default function VisitsChart({ points }: VisitsChartProps) {
  const max = Math.max(4, ...points.map((p) => p.value));
  const total = points.reduce((sum, p) => sum + p.value, 0);

  return (
    <div>
      <div
        className="flex h-[132px] items-end gap-2"
        role="img"
        aria-label={`Visits over the last 7 days: ${points
          .map((p) => `${p.label} ${p.value}`)
          .join(", ")}`}
      >
        {points.map((point, i) => {
          const height = point.value > 0 ? Math.max(6, Math.round((point.value / max) * 100)) : 0;
          const peak = point.value === max && point.value > 0;
          return (
            <div
              key={point.dateKey}
              className="flex h-full min-w-0 flex-1 flex-col items-center gap-1.5"
            >
              <span className="text-[10px] tabular-nums text-on-neutral">{point.value}</span>
              <div className="flex w-full max-w-[26px] flex-1 items-end overflow-hidden rounded-full bg-white/45 shadow-[inset_0_1px_2px_rgba(13,46,36,0.08)]">
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.7, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    height: `${height}%`,
                    originY: 1,
                    background: peak
                      ? "linear-gradient(180deg, #7fd0b4, #2d7c67)"
                      : "linear-gradient(180deg, #5aa992, #14574a)",
                    boxShadow: "0 6px 14px -8px rgba(20,87,74,0.7)",
                  }}
                  className="w-full rounded-full"
                />
              </div>
              <span className="text-[10px] text-on-neutral">{point.label}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-on-neutral">
        {total === 0
          ? "No visits recorded in the last 7 days."
          : `${total} visit${total === 1 ? "" : "s"} across the last 7 days.`}
      </p>
    </div>
  );
}
