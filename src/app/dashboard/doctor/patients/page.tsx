"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import { Patient } from "@/types";
import { Search, Users } from "lucide-react";

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/patients?page=${page}&limit=20&search=${encodeURIComponent(search)}`);
      setPatients(res.data.data || []);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load patients.");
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">Patients</h1>
          <p className="text-sm text-on-neutral mt-1">Manage and view all patient records</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-neutral" />
          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchData()}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-sm"
          />
        </div>
      </div>

      <PageState loading={loading} error={error} onRetry={fetchData}>
        <DataTable
          columns={[
            {
              key: "name",
              header: "Name",
              render: (row) => (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
                    {row.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <span className="font-medium">{row.name}</span>
                </div>
              ),
            },
            { key: "email", header: "Email" },
            { key: "phone", header: "Phone" },
            {
              key: "blood_group",
              header: "Blood Group",
              render: (row) => (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                  {row.blood_group || "N/A"}
                </span>
              ),
            },
            {
              key: "gender",
              header: "Gender",
              render: (row) => (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-neutral text-on-neutral capitalize">
                  {row.gender}
                </span>
              ),
            },
          ]}
          data={patients}
          total={total}
          page={page}
          limit={20}
          onPageChange={setPage}
        />
      </PageState>
    </div>
  );
}
