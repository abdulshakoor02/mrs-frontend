"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";

export default function PatientDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get("/dashboard/stats").then((res) => setStats(res.data.data));
  }, []);

  if (!stats) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">My Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Upcoming Appointments" value={stats.upcoming_appointments} />
        <StatCard label="Total Visits" value={stats.total_visits} />
        <StatCard label="Prescriptions" value={stats.prescriptions} />
        <StatCard label="Unpaid Invoices" value={stats.unpaid_invoices} />
      </div>
    </div>
  );
}
