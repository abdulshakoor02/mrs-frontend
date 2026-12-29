"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";
import PageState from "@/components/PageState";
import { PageTransition } from "@/components/motion";
import { Building2, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import Link from "next/link";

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
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/tenants");
      setTenants(res.data.data || []);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to load tenants."));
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
    <PageTransition>
      <div>
        {/* Page header */}
        <header className="mb-8 flex flex-col gap-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-primary">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
            Platform overview
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-on-surface md:text-3xl">
            Super Admin Dashboard
          </h1>
          <p className="text-sm text-on-neutral">Manage all tenants and system-wide settings</p>
        </header>

        <PageState loading={loading} error={error} onRetry={fetchData}>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5">
              <StatCard
              label="Total Tenants"
              value={tenants.length}
              icon={Building2}
              iconBg="bg-tertiary/10"
              iconColor="text-tertiary"
              delay={0}
              />
              <StatCard
              label="Active Tenants"
              value={activeCount}
              icon={CheckCircle2}
              iconBg="bg-success-tint"
              iconColor="text-success-text"
              delay={50}
              />
              <StatCard
              label="Inactive Tenants"
              value={inactiveCount}
              icon={XCircle}
              iconBg="bg-danger-tint"
              iconColor="text-danger-text"
              delay={100}
              />
          </div>

          <motion.div
            className="inline-block"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              href="/dashboard/super-admin/tenants"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-card transition-[background-color,box-shadow] duration-200 hover:bg-primary hover:shadow-card-hover"
            >
              Manage Tenants
              <ArrowRight size={16} aria-hidden />
            </Link>
          </motion.div>
        </PageState>
      </div>
    </PageTransition>
  );
}
