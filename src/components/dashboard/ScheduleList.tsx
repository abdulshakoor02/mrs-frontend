"use client";

import { motion } from "motion/react";
import { CalendarDays } from "lucide-react";
import {
  statusClasses,
  statusLabel,
  statusTone,
  type AppointmentView,
} from "@/lib/dashboard";

interface ScheduleListProps {
  appointments: AppointmentView[];
  emptyTitle: string;
  emptyBody: string;
  emptyHref?: string;
  emptyAction?: string;
  compact?: boolean;
}

/** Left status bar per tone — forest, amber, blue, rose, neutral. */
const toneBar: Record<string, string> = {
  mint: "bg-[#14574a]",
  amber: "bg-[#b7791f]",
  sky: "bg-[#3474a6]",
  rose: "bg-[#b4483a]",
  neutral: "bg-border",
};

/** Frosted glass status chip matching the concept's chip palette. */
const toneChip: Record<string, string> = {
  mint: "bg-[rgba(31,110,92,0.12)] text-primary",
  amber: "bg-[rgba(200,141,36,0.16)] text-warn-ink",
  sky: "bg-[rgba(52,116,166,0.14)] text-info-ink",
  rose: "bg-[rgba(190,74,62,0.13)] text-danger-text",
  neutral: "bg-white/50 text-on-neutral",
};

export default function ScheduleList({
  appointments,
  emptyTitle,
  emptyBody,
  emptyHref,
  emptyAction,
  compact = false,
}: ScheduleListProps) {
  if (appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-white/70 bg-white/35 px-6 py-12 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white/60 text-on-neutral shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
          <CalendarDays size={20} aria-hidden />
        </span>
        <div>
          <p className="text-sm font-medium text-on-surface">{emptyTitle}</p>
          <p className="mt-1 text-xs text-on-neutral">{emptyBody}</p>
        </div>
        {emptyHref && emptyAction && (
          <a
            href={emptyHref}
            className="mt-1 inline-flex h-9 items-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary/90"
          >
            {emptyAction}
          </a>
        )}
      </div>
    );
  }

  return (
    <ul className="flex flex-col">
      {appointments.map((appt, i) => {
        const tone = statusTone(appt.status);
        return (
          <motion.li
            key={appt.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
            className={`group flex items-center gap-3 rounded-2xl border-b border-border-light last:border-b-0 ${
              compact ? "py-2.5" : "py-3"
            }`}
          >
            <span
              aria-hidden
              className={`h-9 w-[3px] flex-shrink-0 rounded-full ${toneBar[tone]}`}
            />
            <div className="flex w-[46px] flex-shrink-0 flex-col leading-tight">
              <span className="text-[13px] font-semibold tabular-nums text-on-surface">
                {appt.timeStart || "—"}
              </span>
              <span className="text-[11px] text-on-neutral">{appt.timeEnd || ""}</span>
            </div>
            <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-[rgba(20,87,74,0.14)] text-[11px] font-semibold text-primary">
              {appt.patientInitials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-on-surface">{appt.patientName}</p>
              <p className="truncate text-[11.5px] text-on-neutral">{appt.reason}</p>
            </div>
            <span
              className={`hidden flex-shrink-0 items-center rounded-full px-2.5 py-1 text-[10.5px] font-semibold sm:inline-flex ${toneChip[tone]} ${statusClasses(
                appt.status
              )}`}
            >
              {statusLabel(appt.status)}
            </span>
          </motion.li>
        );
      })}
    </ul>
  );
}
