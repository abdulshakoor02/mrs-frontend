"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import { Tenant } from "@/types";

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get(`/tenants?page=${page}&limit=20`).then((res) => {
      setTenants(res.data.data);
      setTotal(res.data.total);
    });
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Tenants</h1>
      <DataTable
        columns={[
          { key: "name", header: "Name" },
          { key: "slug", header: "Slug" },
          { key: "email", header: "Email" },
          { key: "phone", header: "Phone" },
          {
            key: "is_active",
            header: "Status",
            render: (row) => (
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  row.is_active
                    ? "bg-success-tint text-success-text"
                    : "bg-danger-tint text-danger-text"
                }`}
              >
                {row.is_active ? "Active" : "Inactive"}
              </span>
            ),
          },
        ]}
        data={tenants}
        total={total}
        page={page}
        limit={20}
        onPageChange={setPage}
      />
    </div>
  );
}
