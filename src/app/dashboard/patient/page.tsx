"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";
import PageState from "@/components/PageState";
import { Calendar, Stethoscope, FileText, Receipt } from "lucide-react";

interface PatientStats {
  upcoming_appointments: number;
  total_visits: number;
  prescriptions: number;
  unpaid_invoices: number;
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
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">My Dashboard</h1>
        <p className="text-sm text-on-neutral mt-1">Your health at a glance</p>
      </div>

      <PageState loading={loading} error={error} onRetry={fetchData}>
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            <StatCard
              label="Upcoming Appointments"
              value={stats.upcoming_appointments || 0}
              icon={Calendar}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
              delay={0}
            />
            <StatCard
              label="Total Visits"
              value={stats.total_visits || 0}
              icon={Stethoscope}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
              delay={50}
            />
            <StatCard
              label="Prescriptions"
              value={stats.prescriptions || 0}
              icon={FileText}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
              delay={100}
            />
            <StatCard
              label="Unpaid Invoices"
              value={stats.unpaid_invoices || 0}
              icon={Receipt}
              iconBg="bg-rose-50"
              iconColor="text-rose-600"
              delay={150}
            />
          </div>
        )}
      </PageState>
    </div>
  );
}
