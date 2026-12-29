"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";
import PageState from "@/components/PageState";
import { PageTransition } from "@/components/motion";
import { Calendar, Stethoscope, FileText, Receipt } from "lucide-react";

interface PatientStats {
  upcoming_appointments: number;
  total_visits: number;
  prescriptions: number;
  unpaid_invoices: number;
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

export default function PatientDashboard() {
  const [stats, setStats] = useState<PatientStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/dashboard/stats");
      setStats(res.data.data || {});
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <PageTransition>
      <div>
        {/* Page header */}
        <header className="mb-8 flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-primary">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
            Health summary
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-on-surface md:text-3xl">
            My Dashboard
          </h1>
          <p className="text-sm text-on-neutral">Your health at a glance</p>
        </header>

        <PageState loading={loading} error={error} onRetry={fetchData}>
          {stats && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-5">
              <StatCard
                label="Upcoming Appointments"
                value={stats.upcoming_appointments || 0}
                icon={Calendar}
                iconBg="bg-tertiary/10"
                iconColor="text-tertiary"
                delay={0}
              />
              <StatCard
                label="Total Visits"
                value={stats.total_visits || 0}
                icon={Stethoscope}
                iconBg="bg-accent-tint"
                iconColor="text-accent"
                delay={50}
              />
              <StatCard
                label="Prescriptions"
                value={stats.prescriptions || 0}
                icon={FileText}
                iconBg="bg-warning-tint"
                iconColor="text-warning"
                delay={100}
              />
              <StatCard
                label="Unpaid Invoices"
                value={stats.unpaid_invoices || 0}
                icon={Receipt}
                iconBg="bg-danger-tint"
                iconColor="text-danger-text"
                delay={150}
              />
            </div>
          )}
        </PageState>
      </div>
    </PageTransition>
  );
}
