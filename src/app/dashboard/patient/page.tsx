"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  FileText,
  HeartPulse,
  Pill,
  Receipt,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { PageTransition } from "@/components/motion";
import KpiCard from "@/components/dashboard/KpiCard";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import VisitsChart from "@/components/dashboard/VisitsChart";
import {
  fetchPatientDashboard,
  formatCurrency,
  formatDay,
  formatLongDay,
  statusClasses,
  statusLabel,
  type PatientDashboardData,
} from "@/lib/dashboard";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<PatientDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const result = await fetchPatientDashboard(user);
      setData(result);
      setError(
        result.degraded
          ? "Some of your health data could not be loaded. Showing what is available."
          : null
      );
    } catch {
      setError("Failed to load your health summary.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const kpis = data?.kpis ?? {
    upcomingAppointments: 0,
    totalVisits: 0,
    prescriptions: 0,
    unpaidInvoices: 0,
    outstanding: 0,
  };
  const next = data?.nextAppointment ?? null;
  const firstName = (user?.name || "there").split(" ")[0];

  return (
    <PageTransition>
      <div>
        <DashboardHeader
          eyebrow="Health summary"
          title={`${greeting()}, ${firstName}`}
          subtitle={
            next
              ? `Your next visit is with ${next.doctorName} on ${formatLongDay(next.date)} at ${next.timeStart}.`
              : "You have no upcoming appointments. Book a visit whenever you are ready."
          }
          actions={
            <Link
              href="/dashboard/patient/appointments"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary/90"
            >
              <CalendarDays size={16} aria-hidden />
              Book a visit
            </Link>
          }
        />

        {error && (
          <div
            role="alert"
            className="mb-5 flex flex-col gap-3 rounded-[22px] border border-white/60 bg-coral-tint/70 px-4 py-3 text-sm text-coral-text shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-[22px] sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                load();
              }}
              className="inline-flex h-8 w-fit items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3 text-xs font-semibold text-coral-text shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-colors hover:bg-white/85"
            >
              <RefreshCw size={13} aria-hidden /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div role="status" aria-live="polite" className="min-h-[50vh]">
            <span className="sr-only">Loading your health summary…</span>
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-[150px] animate-pulse rounded-[28px] border border-white/60 bg-white/40 backdrop-blur-[22px]"
                />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="h-[340px] animate-pulse rounded-[28px] border border-white/60 bg-white/40 backdrop-blur-[22px] lg:col-span-7" />
              <div className="h-[340px] animate-pulse rounded-[28px] border border-white/60 bg-white/40 backdrop-blur-[22px] lg:col-span-5" />
            </div>
          </div>
        ) : (
          <>
            <section
              aria-label="Key figures"
              className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4"
            >
              <KpiCard
                label="Upcoming appointments"
                value={kpis.upcomingAppointments}
                hint={next ? `Next ${formatDay(next.date)}` : "None scheduled"}
                icon={CalendarDays}
                tone="forest"
                index={0}
                href="/dashboard/patient/appointments"
              />
              <KpiCard
                label="Total visits"
                value={kpis.totalVisits}
                hint="Care history"
                icon={Stethoscope}
                index={1}
                href="/dashboard/patient/appointments"
              />
              <KpiCard
                label="Active prescriptions"
                value={kpis.prescriptions}
                hint="Medication plans"
                icon={Pill}
                index={2}
                href="/dashboard/patient/prescriptions"
              />
              <KpiCard
                label="Unpaid invoices"
                value={kpis.unpaidInvoices}
                hint={formatCurrency(kpis.outstanding)}
                icon={Receipt}
                tone={kpis.unpaidInvoices > 0 ? "alert" : "paper"}
                index={3}
                href="/dashboard/patient/invoices"
              />
            </section>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
              <section className="relative overflow-hidden rounded-[28px] border border-white/70 bg-[linear-gradient(140deg,rgba(255,255,255,0.86),rgba(255,255,255,0.48))] p-6 text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55] lg:col-span-7">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-[rgba(95,180,155,0.3)] blur-2xl"
                />
                <div className="relative">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-on-neutral">
                    Next appointment
                  </p>
                  {next ? (
                    <>
                      <h2 className="font-display mt-2 text-[30px] leading-tight tracking-tight">
                        {formatLongDay(next.date)}
                      </h2>
                      <p className="mt-1 text-sm text-on-neutral">
                        {next.timeStart} – {next.timeEnd} · {next.reason}
                      </p>
                      <div className="mt-5 flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full border border-white/70 bg-white/60 text-xs font-semibold text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                          {next.doctorName
                            .split(" ")
                            .filter((w) => w !== "Dr." && w !== "Dr")
                            .slice(0, 2)
                            .map((w) => w[0]?.toUpperCase())
                            .join("") || "DR"}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-on-surface">{next.doctorName}</p>
                          <p className="text-xs text-on-neutral">City Hospital</p>
                        </div>
                      </div>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Link
                          href="/dashboard/patient/appointments"
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-transform hover:-translate-y-0.5"
                        >
                          Visit details
                          <ArrowUpRight size={14} aria-hidden />
                        </Link>
                        <Link
                          href="/dashboard/patient/appointments"
                          className="inline-flex h-10 items-center rounded-full border border-white/70 bg-white/45 px-4 text-sm font-medium text-on-surface transition-colors hover:bg-white/75"
                        >
                          Reschedule
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="font-display mt-2 text-[28px] leading-tight tracking-tight">
                        Nothing booked yet
                      </h2>
                      <p className="mt-1 max-w-[40ch] text-sm text-on-neutral">
                        When you book a visit it will show up here with the time, doctor and
                        location.
                      </p>
                      <Link
                        href="/dashboard/patient/appointments"
                        className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-transform hover:-translate-y-0.5"
                      >
                        Book a visit
                        <ArrowUpRight size={14} aria-hidden />
                      </Link>
                    </>
                  )}
                </div>
              </section>

              <section className="rounded-[28px] border border-white/60 bg-white/62 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55] lg:col-span-5">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                      Medication
                    </p>
                    <h2 className="font-display mt-1 text-xl tracking-tight text-on-surface">
                      Your prescriptions
                    </h2>
                  </div>
                  <Link
                    href="/dashboard/patient/prescriptions"
                    className="inline-flex items-center gap-1 text-xs font-medium text-on-neutral transition-colors hover:text-on-surface"
                  >
                    All
                    <ArrowUpRight size={13} aria-hidden />
                  </Link>
                </div>
                {data?.medications.length ? (
                  <ul className="flex flex-col gap-2">
                    {data.medications.slice(0, 4).map((med, i) => (
                      <li
                        key={`${med.name}-${i}`}
                        className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/45 px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                      >
                        <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full border border-white/70 bg-white/60 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                          <Pill size={16} aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-on-surface">
                            {med.name}{" "}
                            {med.dosage && (
                              <span className="font-normal text-on-neutral">· {med.dosage}</span>
                            )}
                          </p>
                          <p className="truncate text-xs text-on-neutral">
                            {med.frequency}
                            {med.duration ? ` · ${med.duration}` : ""}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-2xl border border-white/60 bg-white/40 px-4 py-5 text-sm text-on-neutral">
                    No medications are currently on your record.
                  </p>
                )}
              </section>

              <section className="rounded-[28px] border border-white/60 bg-white/62 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55] lg:col-span-7">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                      Care history
                    </p>
                    <h2 className="font-display mt-1 text-xl tracking-tight text-on-surface">
                      Upcoming & recent visits
                    </h2>
                  </div>
                  <Link
                    href="/dashboard/patient/appointments"
                    className="inline-flex items-center gap-1 text-xs font-medium text-on-neutral transition-colors hover:text-on-surface"
                  >
                    All visits
                    <ArrowUpRight size={13} aria-hidden />
                  </Link>
                </div>
                {data?.upcoming.length ? (
                  <ul className="flex flex-col">
                    {data.upcoming.slice(0, 5).map((appt) => (
                      <li
                        key={appt.id}
                        className="flex items-center gap-3 border-b border-white/60 py-3.5 last:border-b-0"
                      >
                        <span className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full border border-white/70 bg-white/60 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                          <CalendarDays size={16} aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-on-surface">
                            {appt.reason}
                          </p>
                          <p className="truncate text-xs text-on-neutral">
                            {appt.doctorName} · {formatDay(appt.date)} at {appt.timeStart}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${statusClasses(
                            appt.status
                          )}`}
                        >
                          {statusLabel(appt.status)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-2xl border border-white/60 bg-white/40 px-4 py-5 text-sm text-on-neutral">
                    You have no upcoming visits on record.
                  </p>
                )}
              </section>

              <div className="flex flex-col gap-4 lg:col-span-5">
                <section className="rounded-[28px] border border-white/60 bg-white/62 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55]">
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                        Last 7 days
                      </p>
                      <h2 className="font-display mt-1 text-xl tracking-tight text-on-surface">
                        Visit rhythm
                      </h2>
                    </div>
                    <HeartPulse size={18} className="text-coral" aria-hidden />
                  </div>
                  <VisitsChart points={data?.week ?? []} />
                </section>

                <section className="rounded-[28px] border border-white/60 bg-white/62 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55]">
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                        Documents
                      </p>
                      <h2 className="font-display mt-1 text-xl tracking-tight text-on-surface">
                        Reports
                      </h2>
                    </div>
                    <Link
                      href="/dashboard/patient/reports"
                      className="inline-flex items-center gap-1 text-xs font-medium text-on-neutral transition-colors hover:text-on-surface"
                    >
                      All
                      <ArrowUpRight size={13} aria-hidden />
                    </Link>
                  </div>
                  {data?.reports.length ? (
                    <ul className="flex flex-col">
                      {data.reports.slice(0, 3).map((r) => (
                        <li
                          key={r.id}
                          className="flex items-center gap-3 border-b border-white/60 py-2.5 last:border-b-0"
                        >
                          <FileText size={15} className="flex-shrink-0 text-on-neutral" aria-hidden />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-on-surface">
                              {r.title || "Untitled report"}
                            </p>
                            <p className="truncate text-[11px] text-on-neutral">
                              {formatDay(r.date ?? r.created_at)}
                            </p>
                          </div>
                          <span className="rounded-full border border-white/70 bg-white/60 px-2 py-0.5 text-[10px] font-medium text-on-neutral">
                            {r.type || "file"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rounded-2xl border border-white/60 bg-white/40 px-4 py-5 text-sm text-on-neutral">
                      No reports have been shared with you yet.
                    </p>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </PageTransition>
  );
}
