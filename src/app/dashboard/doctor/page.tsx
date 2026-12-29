"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";
import PageState from "@/components/PageState";
import { PageTransition } from "@/components/motion";
import { Calendar, Users, FileText, Receipt } from "lucide-react";

interface DoctorStats {
  today_appointments: number;
  total_patients: number;
  pending_prescriptions: number;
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

export default function DoctorDashboard() {
  const [stats, setStats] = useState<DoctorStats | null>(null);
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
        <header className="mb-8 flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-primary">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
            Practice overview
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-on-surface md:text-3xl">
            Dashboard
          </h1>
          <p className="text-sm text-on-neutral">Overview of your medical practice</p>
        </header>

        <PageState loading={loading} error={error} onRetry={fetchData}>
          {stats && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:gap-5">
              <StatCard
                label="Today's Appointments"
                value={stats.today_appointments || 0}
                icon={Calendar}
                iconBg="bg-tertiary/10"
                iconColor="text-tertiary"
                delay={0}
              />
              <StatCard
                label="Total Patients"
                value={stats.total_patients || 0}
                icon={Users}
                iconBg="bg-accent-tint"
                iconColor="text-accent"
                delay={50}
              />
              <StatCard
                label="Pending Prescriptions"
                value={stats.pending_prescriptions || 0}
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
