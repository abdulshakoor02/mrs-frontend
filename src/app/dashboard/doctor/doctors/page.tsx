"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import { DoctorProfile } from "@/types";

export default function DoctorsPage() {
  const [items, setItems] = useState<DoctorProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/doctors?page=${page}&limit=20`);
      setItems(res.data.data || []);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load doctors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-bold text-primary mb-6">Doctors</h1>
      <PageState loading={loading} error={error} onRetry={fetchData}>
        <DataTable
          columns={[
            { key: "specialization", header: "Specialization" },
            { key: "qualification", header: "Qualification" },
            { key: "license_number", header: "License" },
            {
              key: "consultation_fee",
              header: "Fee",
              render: (row) => `$${row.consultation_fee?.toFixed(2) || "0.00"}`,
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
