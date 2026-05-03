"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import { Report } from "@/types";

const typeColors: Record<string, string> = {
  lab: "bg-accent-tint text-accent",
  imaging: "bg-warning-tint text-warning-text",
  prescription: "bg-success-tint text-success-text",
  discharge: "bg-danger-tint text-danger-text",
  referral: "bg-accent-tint text-accent",
  other: "bg-gray-100 text-gray-700",
};

export default function ReportsPage() {
  const [items, setItems] = useState<Report[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/reports?page=${page}&limit=20`);
      setItems(res.data.data || []);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-bold text-primary mb-6">Reports</h1>
      <PageState loading={loading} error={error} onRetry={fetchData}>
        <DataTable
          columns={[
            { key: "title", header: "Title" },
            {
              key: "type",
              header: "Type",
              render: (row) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeColors[row.type] || "bg-gray-100"}`}>
                  {row.type}
                </span>
              ),
            },
            { key: "file_name", header: "File" },
            {
              key: "file_size",
              header: "Size",
              render: (row) => `${(row.file_size / 1024).toFixed(1)} KB`,
            },
            {
              key: "date",
              header: "Date",
              render: (row) => row.date ? new Date(row.date).toLocaleDateString() : "-",
            },
            {
              key: "file_url",
              header: "Action",
              render: (row) => (
                <a href={row.file_url} target="_blank" className="text-accent hover:underline text-sm">
                  View
                </a>
              ),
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
