"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  FileText,
  Plus,
  Receipt,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { PageTransition } from "@/components/motion";
import KpiCard from "@/components/dashboard/KpiCard";
import ProgressGauge from "@/components/dashboard/ProgressGauge";
import VisitsChart from "@/components/dashboard/VisitsChart";
import ScheduleList from "@/components/dashboard/ScheduleList";
import AppointmentBoard from "@/components/dashboard/AppointmentBoard";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import {
  fetchDoctorDashboard,
  formatCurrency,
  type ActivityItem,
  type DoctorDashboardData,
  type InsightItem,
} from "@/lib/dashboard";

/** Shared Glass Studio card surface (matches concept L `.card`). */
const GLASS_CARD =
  "glass-card relative overflow-hidden rounded-[28px] p-5";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function activityDot(kind: ActivityItem["kind"]): string {
  switch (kind) {
    case "appointment":
      return "bg-primary shadow-[0_0_0_4px_rgba(31,110,92,0.12)]";
    case "prescription":
      return "bg-[#7a8f2c] shadow-[0_0_0_4px_rgba(122,143,44,0.14)]";
    case "invoice":
      return "bg-[#b7794a] shadow-[0_0_0_4px_rgba(183,121,74,0.14)]";
    default:
      return "bg-accent shadow-[0_0_0_4px_rgba(31,110,92,0.12)]";
  }
}

/**
 * Doctor dashboard — Glass Studio layout.
 *
 * BOARD_SLOT contract
 * -------------------
 * `const boardSlot: React.ReactNode = <AppointmentBoard appointments={today} />;`
 * near the top of the component is the insertion point. It is currently wired
 * to src/components/dashboard/AppointmentBoard.tsx (props: `appointments:
 * AppointmentView[]`, receiving the same `today` array the schedule list used).
 *
 * When `boardSlot` is non-null the page renders it full-width (lg:col-span-12)
 * in a glass card as the first row of the dashboard grid, puts gauge (5) +
 * visits (7) side by side in the next row, and keeps worth-a-look (5) + recent
 * activity (7) below. Setting `boardSlot` to `null` restores the classic
 * fallback: schedule list (7) + gauge/visits side column (5).
 */
export default function DoctorDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DoctorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await fetchDoctorDashboard(user);
      setData(result);
      setError(
        result.degraded
          ? "Some dashboard data could not be loaded. Showing what is available."
          : null
      );
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const today = data?.todayAppointments ?? [];
  const seen = today.filter((a) => a.status === "completed").length;
  const total = today.length;
  const remaining = Math.max(0, total - seen);
  const nextAppointment = today.find((a) => a.status !== "completed");

  const kpis = data?.kpis ?? {
    todayAppointments: 0,
    totalPatients: 0,
    prescriptions: 0,
    unpaidInvoices: 0,
    outstanding: 0,
  };

  const insights: InsightItem[] = data?.insights ?? [];
  const activity = data?.activity ?? [];

  // ── BOARD_SLOT ──────────────────────────────────────────────
  // Glass Studio kanban board (src/components/dashboard/AppointmentBoard.tsx,
  // created by board-dev). Props: `appointments: AppointmentView[]` — the same
  // `today` array used by the schedule list. Set to `null` to fall back to the
  // classic schedule list layout.
  const boardSlot: React.ReactNode = <AppointmentBoard appointments={today} />;
  // ────────────────────────────────────────────────────────────

  const gaugeCard = (
    <section className={`${GLASS_CARD} lg:col-span-5`}>
      <div className="flex items-center gap-5">
        <ProgressGauge value={seen} total={total} label="seen today" />
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
            Day progress
          </p>
          <h2 className="font-display mt-1 text-[18px] font-bold tracking-[-0.02em] text-on-surface">
            Stay on rhythm
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-on-neutral">
            {total === 0
              ? "Nothing booked yet today."
              : nextAppointment
              ? `${remaining} visit${remaining === 1 ? "" : "s"} remaining · next at ${nextAppointment.timeStart}`
              : "Every visit for today is complete."}
          </p>
          <div className="mt-3 flex gap-4 text-[10.5px] text-on-neutral">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[3px] bg-primary" /> Seen
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[3px] border border-border bg-white/50" />{" "}
              Remaining
            </span>
          </div>
        </div>
      </div>
    </section>
  );

  const visitsCard = (
    <section className={`${GLASS_CARD} p-4 sm:p-5 lg:col-span-7`}>
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
            Last 7 days
          </p>
          <h2 className="font-display mt-1 text-[18px] font-bold tracking-[-0.02em] text-on-surface">
            Patient visits
          </h2>
        </div>
        <span className="font-display text-[26px] font-bold tracking-[-0.03em] tabular-nums text-on-surface">
          {data?.week.reduce((sum, p) => sum + p.value, 0) ?? 0}
        </span>
      </div>
      <VisitsChart points={data?.week ?? []} />
    </section>
  );

  return (
    <PageTransition>
      <div>
        <DashboardHeader
          eyebrow="Practice overview"
          title={`${greeting()}, ${
            user?.role === "doctor" ? "Dr. " : ""
          }${(user?.name || "there").split(" ").slice(-1)[0] || "there"}`}
          subtitle={
            loading ? (
              "Loading your practice snapshot…"
            ) : total > 0 ? (
              <>
                You have <strong className="font-semibold text-on-surface">{total}</strong>{" "}
                appointment{total === 1 ? "" : "s"} today, and{" "}
                <strong className="font-semibold text-on-surface">{remaining}</strong> still to
                see.
              </>
            ) : (
              "Your schedule is clear today. Open the calendar to book a visit."
            )
          }
          actions={
            <>
              <Link
                href="/dashboard/doctor/appointments"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/60 bg-white/55 px-4 text-sm font-medium text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-white/80 hover:bg-white/75"
              >
                <CalendarDays size={16} aria-hidden />
                Today
              </Link>
              <Link
                href="/dashboard/doctor/appointments"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[linear-gradient(180deg,#1b6353,#14574a)] px-4 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:-translate-y-0.5 hover:brightness-110"
              >
                <Plus size={16} aria-hidden />
                New appointment
              </Link>
            </>
          }
        />

        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-col gap-3 rounded-[20px] border border-coral/30 bg-coral-tint/60 px-4 py-3 text-sm text-coral-text backdrop-blur-md sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                load();
              }}
              className="inline-flex h-8 w-fit items-center gap-1.5 rounded-full bg-white/70 px-3 text-xs font-semibold text-coral-text shadow-card"
            >
              <RefreshCw size={13} aria-hidden /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <section
              aria-label="Key figures"
              className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"
            >
              <KpiCard
                label="Today's appointments"
                value={kpis.todayAppointments}
                hint={total === 0 ? "Nothing booked" : remaining > 0 ? `${remaining} still to see` : "All caught up"}
                icon={CalendarDays}
                tone="forest"
                index={0}
                href="/dashboard/doctor/appointments"
              />
              <KpiCard
                label="Total patients"
                value={kpis.totalPatients}
                hint="Patient records"
                icon={Users}
                index={1}
                href="/dashboard/doctor/patients"
              />
              <KpiCard
                label="Prescriptions on file"
                value={kpis.prescriptions}
                hint="Medication plans"
                icon={FileText}
                index={2}
                href="/dashboard/doctor/prescriptions"
              />
              <KpiCard
                label="Unpaid invoices"
                value={kpis.unpaidInvoices}
                hint={formatCurrency(kpis.outstanding)}
                icon={Receipt}
                tone={kpis.unpaidInvoices > 0 ? "alert" : "paper"}
                index={3}
                href="/dashboard/doctor/invoices"
              />
            </section>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
              {boardSlot ? (
                /* Board-first layout (concept L): board spans all 12 columns. */
                <section
                  aria-label="Appointment board"
                  className="min-w-0 rounded-[28px] border border-white/60 bg-white/40 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_24px_44px_-22px_rgba(13,46,36,0.38)] backdrop-blur-[22px] backdrop-saturate-[1.55] lg:col-span-12"
                >
                  {boardSlot}
                </section>
              ) : (
                <>
                  <section className={`${GLASS_CARD} lg:col-span-7`}>
                    <div className="mb-4 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                          Live queue
                        </p>
                        <h2 className="font-display mt-1 text-[18px] font-bold tracking-[-0.02em] text-on-surface">
                          Today&apos;s schedule
                        </h2>
                      </div>
                      <Link
                        href="/dashboard/doctor/appointments"
                        className="inline-flex items-center gap-1 text-xs font-medium text-on-neutral transition-colors hover:text-on-surface"
                      >
                        All appointments
                        <ArrowUpRight size={13} aria-hidden />
                      </Link>
                    </div>
                    <ScheduleList
                      appointments={today.slice(0, 5)}
                      emptyTitle="No appointments today"
                      emptyBody="When a visit is booked for today, it will appear here in time order."
                      emptyHref="/dashboard/doctor/appointments"
                      emptyAction="Open schedule"
                    />
                  </section>

                  <div className="flex flex-col gap-4 lg:col-span-5">
                    {gaugeCard}
                    {visitsCard}
                  </div>
                </>
              )}

              {boardSlot && (
                <>
                  {gaugeCard}
                  {visitsCard}
                </>
              )}

              <section className={`${GLASS_CARD} lg:col-span-5`}>
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                      Care signals
                    </p>
                    <h2 className="font-display mt-1 text-[18px] font-bold tracking-[-0.02em] text-on-surface">
                      Worth a look
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-coral-tint/80 px-2.5 py-1 text-[10.5px] font-semibold text-coral-text">
                    <Sparkles size={11} aria-hidden />
                    {insights.length} new
                  </span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {insights.length === 0 ? (
                    <p className="rounded-2xl border border-white/50 bg-white/40 px-4 py-5 text-sm text-on-neutral">
                      Nothing needs attention right now.
                    </p>
                  ) : (
                    insights.map((insight, i) => (
                      <div
                        key={insight.id}
                        className={`flex gap-3 rounded-2xl border p-3.5 transition-transform duration-200 hover:-translate-y-0.5 ${
                          i === 0
                            ? "border-white/55 bg-white/45"
                            : "border-white/55 bg-white/38"
                        }`}
                      >
                        <span
                          className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ${
                            i === 0 ? "text-primary" : "text-coral-text"
                          }`}
                        >
                          {insight.id === "billing" ? (
                            <Receipt size={16} aria-hidden />
                          ) : insight.id === "confirm" ? (
                            <ClipboardList size={16} aria-hidden />
                          ) : (
                            <Sparkles size={16} aria-hidden />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-semibold text-on-surface">{insight.label}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-on-neutral">
                            {insight.text}
                          </p>
                          <Link
                            href={insight.href}
                            className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-primary transition-colors hover:text-primary/80"
                          >
                            {insight.action}
                            <ArrowUpRight size={12} aria-hidden />
                          </Link>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className={`${GLASS_CARD} lg:col-span-7`}>
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                      Handoff
                    </p>
                    <h2 className="font-display mt-1 text-[18px] font-bold tracking-[-0.02em] text-on-surface">
                      Recent activity
                    </h2>
                  </div>
                </div>
                {activity.length === 0 ? (
                  <p className="rounded-2xl border border-white/50 bg-white/40 px-4 py-5 text-sm text-on-neutral">
                    Activity will appear here as your team books visits and issues documents.
                  </p>
                ) : (
                  <ul className="flex flex-col">
                    {activity.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-3 border-b border-border-light py-3 last:border-b-0"
                      >
                        <span
                          aria-hidden
                          className={`h-2 w-2 flex-shrink-0 rounded-full ${activityDot(
                            item.kind
                          )}`}
                        />
                        <p className="min-w-0 flex-1 text-[12.5px] text-on-surface">{item.text}</p>
                        <time className="flex-shrink-0 text-[10.5px] text-on-neutral">
                          {item.time}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
}

function DashboardSkeleton() {
  const card =
    "animate-pulse rounded-[28px] border border-white/60 bg-white/40 backdrop-blur-[22px]";
  return (
    <div role="status" aria-live="polite" className="min-h-[50vh]">
      <span className="sr-only">Loading dashboard…</span>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`h-[150px] ${card}`} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className={`h-[320px] lg:col-span-7 ${card}`} />
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className={`h-[196px] ${card}`} />
          <div className={`h-[260px] ${card}`} />
        </div>
      </div>
    </div>
  );
}
