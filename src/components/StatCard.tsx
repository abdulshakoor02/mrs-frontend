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
  iconBg = "bg-white/55",
  iconColor = "text-primary",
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
      className="group relative h-full overflow-hidden rounded-[24px] border border-white/60 bg-white/62 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55] transition-shadow duration-300 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_24px_44px_-22px_rgba(13,46,36,0.38)]"
    >
      {/* Specular sheen, matching .glass-sheen in globals.css. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(255,255,255,0.55),transparent_38%)] opacity-70"
      />
      {/* Soft coral that blooms on hover, kept behind the content. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-coral/15 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg} shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] ring-1 ring-white/70 transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-105`}
        >
          <Icon size={18} className={iconColor} aria-hidden />
        </div>

        {trend && (
          <div
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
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

      <p className="font-display relative mt-5 bg-[linear-gradient(180deg,#0f3b32,#2d7c67)] bg-clip-text text-[34px] font-bold leading-none tracking-[-0.03em] text-transparent tabular-nums">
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
      <p className="relative mt-2 text-[13px] text-on-neutral">{label}</p>
    </motion.div>
  );
}
