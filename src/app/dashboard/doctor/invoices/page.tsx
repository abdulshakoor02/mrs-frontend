"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import { Invoice } from "@/types";

const statusColors: Record<string, string> = {
  unpaid: "bg-warning-tint text-warning-text",
  paid: "bg-success-tint text-success-text",
  cancelled: "bg-danger-tint text-danger-text",
};

export default function InvoicesPage() {
  const [items, setItems] = useState<Invoice[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/invoices?page=${page}&limit=20`);
      setItems(res.data.data || []);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load invoices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-bold text-primary mb-6">Invoices</h1>
      <PageState loading={loading} error={error} onRetry={fetchData}>
        <DataTable
          columns={[
            { key: "invoice_number", header: "Invoice #" },
            {
              key: "total",
              header: "Total",
              render: (row) => `$${row.total.toFixed(2)}`,
            },
            {
              key: "paid_amount",
              header: "Paid",
              render: (row) => `$${row.paid_amount.toFixed(2)}`,
            },
            {
              key: "status",
              header: "Status",
              render: (row) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[row.status] || "bg-gray-100"}`}>
                  {row.status}
                </span>
              ),
            },
            {
              key: "due_date",
              header: "Due Date",
              render: (row) => row.due_date ? new Date(row.due_date).toLocaleDateString() : "-",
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
