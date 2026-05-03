"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import { Appointment } from "@/types";
import { Calendar } from "lucide-react";

const statusConfig: Record<string, { bg: string; text: string; dot: string; border: string }> = {
  pending: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500", border: "border-amber-200" },
  confirmed: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", border: "border-emerald-200" },
  completed: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500", border: "border-blue-200" },
  cancelled: { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500", border: "border-rose-200" },
  "no-show": { bg: "bg-slate-50", text: "text-slate-700", dot: "bg-slate-400", border: "border-slate-200" },
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/appointments?page=${page}&limit=20`);
      setAppointments(res.data.data || []);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  return (
    <div>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">Appointments</h1>
        <p className="text-sm text-on-neutral mt-1">Manage all patient appointments</p>
      </div>

      <PageState loading={loading} error={error} onRetry={fetchData}>
        <DataTable
          columns={[
            { key: "date", header: "Date", render: (row) => new Date(row.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }) },
            { key: "time_slot", header: "Time", render: (row) => `${row.time_slot.start} – ${row.time_slot.end}` },
            { key: "reason", header: "Reason" },
            {
              key: "status",
              header: "Status",
              render: (row) => {
                const config = statusConfig[row.status] || statusConfig["no-show"];
                return (
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${config.bg} ${config.text} ${config.border}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                    {row.status}
                  </span>
                );
              },
            },
          ]}
          data={appointments}
          total={total}
          page={page}
          limit={20}
          onPageChange={setPage}
        />
      </PageState>
    </div>
  );
}
