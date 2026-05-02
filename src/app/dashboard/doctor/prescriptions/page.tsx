"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import { Prescription } from "@/types";

export default function PrescriptionsPage() {
  const [items, setItems] = useState<Prescription[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get(`/prescriptions?page=${page}&limit=20`).then((res) => {
      setItems(res.data.data);
      setTotal(res.data.total);
    });
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Prescriptions</h1>
      <DataTable
        columns={[
          { key: "diagnosis", header: "Diagnosis" },
          {
            key: "medications",
            header: "Medications",
            render: (row) => row.medications.map((m: any) => m.name).join(", "),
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
    </div>
  );
}
