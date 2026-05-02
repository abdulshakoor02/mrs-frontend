"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import { Patient } from "@/types";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get(`/patients?page=${page}&limit=20&search=${search}`).then((res) => {
      setPatients(res.data.data);
      setTotal(res.data.total);
    });
  }, [page, search]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-primary">Patients</h1>
        <input
          type="text"
          placeholder="Search patients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 rounded-[6px] border border-border focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>
      <DataTable
        columns={[
          { key: "name", header: "Name" },
          { key: "email", header: "Email" },
          { key: "phone", header: "Phone" },
          { key: "blood_group", header: "Blood Group" },
          {
            key: "gender",
            header: "Gender",
            render: (row) => (
              <span className="capitalize">{row.gender}</span>
            ),
          },
        ]}
        data={patients}
        total={total}
        page={page}
        limit={20}
        onPageChange={setPage}
      />
    </div>
  );
}
