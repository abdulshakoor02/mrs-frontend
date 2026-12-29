"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import Modal from "@/components/Modal";
import { PageTransition, Reveal } from "@/components/motion";
import { Tenant } from "@/types";
import { Plus, Copy, Check } from "lucide-react";

const fieldClass =
  "w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm text-on-surface placeholder:text-on-neutral/60 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all";

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    email: "",
    phone: "",
    address: "",
    is_active: true,
  });

  const [credentials, setCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/tenants?page=${page}&limit=20`);
      setTenants(res.data.data || []);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load tenants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const handleNameChange = (value: string) => {
    const slug = value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    setForm((prev) => ({ ...prev, name: value, slug }));
  };

  const resetForm = () => {
    setForm({ name: "", slug: "", email: "", phone: "", address: "", is_active: true });
    setFormError(null);
  };

  const handleCopy = async (text: string, field: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      setFormError("Name and slug are required.");
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const res = await api.post("/tenants", form);
      const data = res.data.data;
      setIsModalOpen(false);
      resetForm();
      fetchData();
      if (data?.admin_email && data?.admin_password) {
        setCredentials({ email: data.admin_email, password: data.admin_password });
      }
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to create tenant.");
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
            <h1 className="text-2xl md:text-3xl font-semibold text-on-surface tracking-tight">Tenants</h1>
            <p className="text-sm text-on-neutral mt-1">Manage all healthcare tenants</p>
          </div>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary/90 transition-all duration-200 shadow-card hover:shadow-card-hover"
          >
            <Plus size={18} />
            Add Tenant
          </motion.button>
        </div>

        {/* Credentials success banner */}
        {credentials && (
          <Reveal className="mb-6">
            <div className="bg-success-tint border border-success/20 rounded-2xl p-5 shadow-card">
              <h3 className="text-sm font-bold text-success-text mb-3 flex items-center gap-2">
                <Check size={16} className="text-success" />
                Tenant created successfully! Admin credentials:
              </h3>
              <div className="space-y-2 max-w-md">
                <div className="flex items-center justify-between bg-surface rounded-xl px-4 py-3 border border-success/15 shadow-card">
                  <div>
                    <span className="text-xs text-on-neutral font-medium">Email</span>
                    <p className="text-sm font-semibold text-on-surface">{credentials.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(credentials.email, "email")}
                    className="p-2 rounded-lg hover:bg-neutral text-on-neutral hover:text-on-surface transition-colors"
                    title="Copy email"
                  >
                    {copiedField === "email" ? <Check size={16} className="text-success" /> : <Copy size={16} />}
                  </button>
                </div>
                <div className="flex items-center justify-between bg-surface rounded-xl px-4 py-3 border border-success/15 shadow-card">
                  <div>
                    <span className="text-xs text-on-neutral font-medium">Password</span>
                    <p className="text-sm font-semibold text-on-surface font-mono">{credentials.password}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(credentials.password, "password")}
                    className="p-2 rounded-lg hover:bg-neutral text-on-neutral hover:text-on-surface transition-colors"
                    title="Copy password"
                  >
                    {copiedField === "password" ? <Check size={16} className="text-success" /> : <Copy size={16} />}
                  </button>
                </div>
              </div>
              <p className="text-xs text-on-neutral mt-3">
                Share these credentials with the tenant admin. They can log in and change their password.
              </p>
              <button
                type="button"
                onClick={() => setCredentials(null)}
                className="mt-3 text-xs text-primary font-semibold hover:underline"
              >
                Dismiss
              </button>
            </div>
          </Reveal>
        )}

        <PageState loading={loading} error={error} onRetry={fetchData}>
          <Reveal>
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
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        row.is_active
                          ? "bg-success-tint text-success-text border-success/20"
                          : "bg-danger-tint text-danger-text border-danger/20"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${row.is_active ? "bg-success" : "bg-danger"}`} />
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
          </Reveal>
        </PageState>

        <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title="Add Tenant">
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div className="p-3 rounded-xl bg-danger-tint border border-danger/20 text-danger-text text-sm font-medium">
                {formError}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">
                Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleNameChange(e.target.value)}
                className={fieldClass}
                placeholder="e.g. Acme Hospital"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">
                Slug <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                className={fieldClass}
                placeholder="e.g. acme-hospital"
                required
              />
              <p className="mt-1 text-xs text-on-neutral">Auto-generated from name. Used in URLs.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1.5">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  className={fieldClass}
                  placeholder="contact@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1.5">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  className={fieldClass}
                  placeholder="+1 234 567 890"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">Address</label>
              <textarea
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                className={`${fieldClass} resize-none`}
                rows={3}
                placeholder="Full address"
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_active"
                checked={form.is_active}
                onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
                className="w-4 h-4 rounded border-border text-primary accent-primary focus:ring-primary/25"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-on-surface">Active</label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="px-5 py-2.5 rounded-xl border border-border text-sm font-semibold text-on-surface hover:bg-neutral transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-all disabled:opacity-50 shadow-card"
              >
                {submitting ? "Creating..." : "Create Tenant"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
