"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";
import PageState from "@/components/PageState";
import { Building2, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

interface TenantSummary {
  id: string;
  name: string;
  is_active: boolean;
}

export default function SuperAdminDashboard() {
  const [tenants, setTenants] = useState<TenantSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/tenants");
      setTenants(res.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load tenants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const activeCount = tenants.filter((t) => t.is_active).length;
  const inactiveCount = tenants.filter((t) => !t.is_active).length;

  return (
    <div>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">Super Admin Dashboard</h1>
        <p className="text-sm text-on-neutral mt-1">Manage all tenants and system-wide settings</p>
      </div>

      <PageState loading={loading} error={error} onRetry={fetchData}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mb-8">
          <StatCard
            label="Total Tenants"
            value={tenants.length}
            icon={Building2}
            iconBg="bg-blue-50"
            iconColor="text-blue-600"
            delay={0}
          />
          <StatCard
            label="Active Tenants"
            value={activeCount}
            icon={CheckCircle2}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-600"
            delay={50}
          />
          <StatCard
            label="Inactive Tenants"
            value={inactiveCount}
            icon={XCircle}
            iconBg="bg-rose-50"
            iconColor="text-rose-600"
            delay={100}
          />
        </div>

        <Link
          href="/dashboard/super-admin/tenants"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-white rounded-xl text-sm font-semibold hover:bg-primary transition-all duration-200 shadow-sm shadow-accent/20 hover:shadow-md hover:shadow-accent/30 hover:-translate-y-0.5"
        >
          Manage Tenants
          <ArrowRight size={16} />
        </Link>
      </PageState>
    </div>
  );
}
