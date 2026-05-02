"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";

export default function SuperAdminDashboard() {
  const [tenants, setTenants] = useState<any[]>([]);

  useEffect(() => {
    api.get("/tenants").then((res) => setTenants(res.data.data));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Super Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard label="Total Tenants" value={tenants.length} />
        <StatCard label="Active Tenants" value={tenants.filter((t) => t.is_active).length} />
      </div>
    </div>
  );
}
