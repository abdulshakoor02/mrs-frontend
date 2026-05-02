"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import { Appointment } from "@/types";

const statusColors: Record<string, string> = {
  pending: "bg-warning-tint text-warning-text",
  confirmed: "bg-success-tint text-success-text",
  completed: "bg-accent-tint text-accent",
  cancelled: "bg-danger-tint text-danger-text",
  "no-show": "bg-danger-tint text-danger-text",
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get(`/appointments?page=${page}&limit=20`).then((res) => {
      setAppointments(res.data.data);
      setTotal(res.data.total);
    });
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Appointments</h1>
      <DataTable
        columns={[
          { key: "date", header: "Date", render: (row) => new Date(row.date).toLocaleDateString() },
          { key: "time_slot", header: "Time", render: (row) => `${row.time_slot.start} - ${row.time_slot.end}` },
          { key: "reason", header: "Reason" },
          {
            key: "status",
            header: "Status",
            render: (row) => (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[row.status] || "bg-gray-100"}`}>
                {row.status}
              </span>
            ),
          },
        ]}
        data={appointments}
        total={total}
        page={page}
        limit={20}
        onPageChange={setPage}
      />
    </div>
  );
}
