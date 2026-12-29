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
  other: "bg-neutral text-on-neutral",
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
  "w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-on-surface placeholder:text-on-neutral/60 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all";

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
            <h1 className="text-2xl md:text-3xl font-semibold text-on-surface tracking-tight">Reports</h1>
            <p className="text-sm text-on-neutral mt-1">Manage medical reports and documents</p>
          </div>
          {canAdd && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all duration-200 shadow-card hover:shadow-card-hover"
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
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${typeColors[row.type] || "bg-neutral text-on-neutral"}`}>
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
              <div className="p-3 rounded-xl bg-danger-tint border border-danger/20 text-danger-text text-sm font-medium">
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
                className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-on-surface hover:bg-neutral transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-all disabled:opacity-50 shadow-card"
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
