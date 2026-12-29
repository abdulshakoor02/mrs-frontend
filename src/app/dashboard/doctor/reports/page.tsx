"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import Modal from "@/components/Modal";
import { PageTransition, Reveal } from "@/components/motion";
import { Report, Patient } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

const typeColors: Record<string, string> = {
  lab: "bg-accent-tint text-primary",
  imaging: "bg-warning-tint text-warning-text",
  prescription: "bg-success-tint text-success-text",
  discharge: "bg-danger-tint text-danger-text",
  referral: "bg-accent-tint text-primary",
  other: "bg-white/55 text-on-neutral",
};

const reportTypes = [
  { value: "lab", label: "Lab" },
  { value: "imaging", label: "Imaging" },
  { value: "prescription", label: "Prescription" },
  { value: "discharge", label: "Discharge Summary" },
  { value: "referral", label: "Referral" },
  { value: "other", label: "Other" },
];

const fieldClass =
  "w-full rounded-2xl border border-white/70 bg-white/55 px-4 py-2.5 text-sm text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] placeholder:text-on-neutral focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all";

export default function ReportsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Report[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);

  const [form, setForm] = useState({
    patient_id: "",
    title: "",
    type: "lab",
    description: "",
    file_url: "",
    file_name: "",
    date: new Date().toISOString().split("T")[0],
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/reports?page=${page}&limit=20`);
      setItems(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const canAdd = user?.role === "admin" || user?.role === "doctor";

  useEffect(() => {
    if (isOpen) {
      api.get("/patients?limit=100").then((res) => setPatients(res.data.data || []));
    }
  }, [isOpen]);

  const resetForm = () => {
    setForm({
      patient_id: "",
      title: "",
      type: "lab",
      description: "",
      file_url: "",
      file_name: "",
      date: new Date().toISOString().split("T")[0],
    });
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || !form.title.trim()) {
      setFormError("Patient and title are required.");
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const payload = {
        patient_id: form.patient_id,
        title: form.title,
        type: form.type,
        description: form.description || undefined,
        file_url: form.file_url || undefined,
        file_name: form.file_name || undefined,
        date: form.date || undefined,
      };
      await api.post("/reports", payload);
      setIsOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to create report.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div>
        {/* Page header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.03em] text-on-surface md:text-[34px]">Reports</h1>
            <p className="text-sm text-on-neutral mt-1">Manage medical reports and documents</p>
          </div>
          {canAdd && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-all duration-200 hover:bg-primary/90 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_16px_28px_-14px_rgba(10,50,42,0.7)]"
            >
              <Plus size={18} />
              Add Report
            </motion.button>
          )}
        </div>

        <PageState loading={loading} error={error} onRetry={fetchData}>
          <Reveal>
            <DataTable
              columns={[
                { key: "title", header: "Title" },
                {
                  key: "type",
                  header: "Type",
                  render: (row) => (
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${typeColors[row.type] || "bg-white/55 text-on-neutral"}`}>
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
                    <a href={row.file_url} target="_blank" rel="noreferrer" className="text-primary hover:text-accent hover:underline text-sm font-semibold transition-colors">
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
          </Reveal>
        </PageState>

        <Modal isOpen={isOpen} onClose={() => { setIsOpen(false); resetForm(); }} title="Add Report" maxWidth="max-w-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div className="rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm font-medium text-danger-text">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">
                Patient <span className="text-danger">*</span>
              </label>
              <select
                value={form.patient_id}
                onChange={(e) => setForm((prev) => ({ ...prev, patient_id: e.target.value }))}
                required
                className={fieldClass}
              >
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">
                Title <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className={fieldClass}
                placeholder="e.g. Blood Test Results"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
                className={fieldClass}
              >
                {reportTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1.5">File URL</label>
                <input
                  type="url"
                  value={form.file_url}
                  onChange={(e) => setForm((prev) => ({ ...prev, file_url: e.target.value }))}
                  className={fieldClass}
                  placeholder="https://example.com/report.pdf"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1.5">File Name</label>
                <input
                  type="text"
                  value={form.file_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, file_name: e.target.value }))}
                  className={fieldClass}
                  placeholder="report.pdf"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                className={fieldClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                className={`${fieldClass} resize-none`}
                rows={3}
                placeholder="Additional notes or description..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setIsOpen(false); resetForm(); }}
                className="rounded-full border border-white/70 bg-white/55 px-5 py-2.5 text-sm font-semibold text-on-surface transition-all hover:bg-white/85"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-all hover:bg-primary/90 disabled:opacity-50"
              >
                {submitting ? "Creating..." : "Create Report"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
