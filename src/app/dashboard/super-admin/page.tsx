"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import PageState from "@/components/PageState";
import { PageTransition } from "@/components/motion";
import KpiCard from "@/components/dashboard/KpiCard";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Building2, CheckCircle2, XCircle, ArrowRight, RefreshCw } from "lucide-react";

interface TenantSummary {
  id: string;
  name: string;
  is_active: boolean;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = (error as { response?: { data?: { message?: unknown } } }).response;
    if (typeof response?.data?.message === "string") {
      return response.data.message;
    }
  }
  return fallback;
}

export default function SuperAdminDashboard() {
  const [tenants, setTenants] = useState<TenantSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const res = await api.get("/tenants?limit=100");
      setTenants(Array.isArray(res.data.data) ? res.data.data : []);
      setError(null);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to load tenants."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const activeCount = tenants.filter((t) => t.is_active).length;
  const inactiveCount = tenants.filter((t) => !t.is_active).length;

  return (
    <PageTransition>
      <div>
        <DashboardHeader
          eyebrow="Platform overview"
          title="Super Admin"
          subtitle="Manage all tenants and system-wide settings across the MRS platform."
          actions={
            <Link
              href="/dashboard/super-admin/tenants"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary/90"
            >
              Manage tenants
              <ArrowRight size={15} aria-hidden />
            </Link>
          }
        />

        {error ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-[22px] border border-white/60 bg-coral-tint/70 px-4 py-3 text-sm text-coral-text shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-[22px] sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                fetchData();
              }}
              className="inline-flex h-8 w-fit items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3 text-xs font-semibold text-coral-text shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-colors hover:bg-white/85"
            >
              <RefreshCw size={13} aria-hidden /> Retry
            </button>
          </div>
        ) : (
          <PageState loading={loading} error={null}>
            <section aria-label="Tenant figures" className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <KpiCard
                label="Total tenants"
                value={tenants.length}
                hint="All clinics"
                icon={Building2}
                tone="forest"
                index={0}
                href="/dashboard/super-admin/tenants"
              />
              <KpiCard
                label="Active tenants"
                value={activeCount}
                hint="Live workspaces"
                icon={CheckCircle2}
                index={1}
                href="/dashboard/super-admin/tenants"
              />
              <KpiCard
                label="Inactive tenants"
                value={inactiveCount}
                hint="Disabled"
                icon={XCircle}
                tone={inactiveCount > 0 ? "alert" : "paper"}
                index={2}
                href="/dashboard/super-admin/tenants"
              />
            </section>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[28px] border border-white/60 bg-white/62 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55]"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-on-neutral">
                    Directory
                  </p>
                  <h2 className="font-display mt-1 text-xl tracking-tight text-on-surface">
                    Tenant overview
                  </h2>
                </div>
                <Link
                  href="/dashboard/super-admin/tenants"
                  className="inline-flex items-center gap-1 text-xs font-medium text-on-neutral transition-colors hover:text-on-surface"
                >
                  Open directory
                  <ArrowRight size={13} aria-hidden />
                </Link>
              </div>
              {tenants.length === 0 ? (
                <p className="rounded-2xl border border-white/60 bg-white/40 px-4 py-6 text-sm text-on-neutral">
                  No tenants have been created yet.
                </p>
              ) : (
                <ul className="flex flex-col">
                  {tenants.slice(0, 6).map((tenant) => (
                    <li
                      key={tenant.id}
                      className="flex items-center gap-3 border-b border-white/60 py-3 last:border-b-0"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-full border border-white/70 bg-white/60 text-[11px] font-semibold text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                        {tenant.name
                          .split(" ")
                          .slice(0, 2)
                          .map((w) => w[0]?.toUpperCase())
                          .join("")}
                      </span>
                      <p className="min-w-0 flex-1 truncate text-sm font-medium text-on-surface">
                        {tenant.name}
                      </p>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          tenant.is_active
                            ? "bg-success-tint text-success-text"
                            : "bg-danger-tint text-danger-text"
                        }`}
                      >
                        {tenant.is_active ? "Active" : "Inactive"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </PageState>
        )}
      </div>
    </PageTransition>
  );
}
