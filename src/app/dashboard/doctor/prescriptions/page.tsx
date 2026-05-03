"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import { Prescription } from "@/types";

export default function PrescriptionsPage() {
  const [items, setItems] = useState<Prescription[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/prescriptions?page=${page}&limit=20`);
      setItems(res.data.data || []);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load prescriptions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-bold text-primary mb-6">Prescriptions</h1>
      <PageState loading={loading} error={error} onRetry={fetchData}>
        <DataTable
          columns={[
            { key: "diagnosis", header: "Diagnosis" },
            {
              key: "medications",
              header: "Medications",
              render: (row) => row.medications.map((m: { name: string }) => m.name).join(", "),
            },
            { key: "advice", header: "Advice" },
            {
              key: "follow_up_date",
              header: "Follow Up",
              render: (row) => row.follow_up_date ? new Date(row.follow_up_date).toLocaleDateString() : "-",
            },
          ]}
          data={items}
          total={total}
          page={page}
          limit={20}
          onPageChange={setPage}
        />
      </PageState>
    </div>
  );
}
