"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StatCard from "@/components/StatCard";

export default function DoctorDashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get("/dashboard/stats").then((res) => setStats(res.data.data));
  }, []);

  if (!stats) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard label="Today's Appointments" value={stats.today_appointments} />
        <StatCard label="Total Patients" value={stats.total_patients} />
        <StatCard label="Pending Prescriptions" value={stats.pending_prescriptions} />
        <StatCard label="Unpaid Invoices" value={stats.unpaid_invoices} />
      </div>
    </div>
  );
}
