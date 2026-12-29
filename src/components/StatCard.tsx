"use client";

import { motion } from "motion/react";
import NumberFlow from "@number-flow/react";
import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconBg?: string;
  iconColor?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
  delay?: number;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Returns a number only when `value` is a finite number or a plain numeric
 * string (e.g. "42", "-3.5"). Formatted strings such as "1,234" or "—" are
 * rendered as plain text so NumberFlow never receives an invalid value.
 */
function toAnimatedNumber(value: string | number): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  const trimmed = value.trim();
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  iconBg = "bg-accent-tint",
  iconColor = "text-accent",
  trend,
  delay = 0,
}: StatCardProps) {
  const numericValue = toAnimatedNumber(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay / 1000, ease: EASE_OUT_EXPO }}
      whileHover={{ y: -3, transition: { duration: 0.2, ease: EASE_OUT_EXPO } }}
      className="group relative h-full overflow-hidden rounded-xl border border-border-light bg-surface p-5 shadow-card transition-[box-shadow,border-color] duration-300 hover:border-primary/20 hover:shadow-card-hover"
    >
      {/* Soft accent that blooms on hover, kept behind the content. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-primary/[0.06] opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconBg} ring-1 ring-inset ring-border/60 transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-105`}
        >
          <Icon size={18} className={iconColor} aria-hidden />
        </div>

        {trend && (
          <div
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
              trend.positive
                ? "bg-success-tint text-success-text"
                : "bg-danger-tint text-danger-text"
            }`}
          >
            {trend.positive ? (
              <TrendingUp size={11} aria-hidden />
            ) : (
              <TrendingDown size={11} aria-hidden />
            )}
            {trend.value}
          </div>
        )}
      </div>

      <p className="relative mt-4 text-[28px] font-semibold leading-none tracking-tight text-on-surface tabular-nums">
        {numericValue !== null ? (
          <NumberFlow
            value={numericValue}
            locales="en-US"
            format={{ maximumFractionDigits: 2 }}
          />
        ) : (
          value
        )}
      </p>
      <p className="relative mt-1.5 text-sm text-on-neutral">{label}</p>
    </motion.div>
  );
}
