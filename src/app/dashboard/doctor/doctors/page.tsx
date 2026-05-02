"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import { DoctorProfile } from "@/types";

export default function DoctorsPage() {
  const [items, setItems] = useState<DoctorProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get(`/doctors?page=${page}&limit=20`).then((res) => {
      setItems(res.data.data);
      setTotal(res.data.total);
    });
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary mb-6">Doctors</h1>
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
    </div>
  );
}
