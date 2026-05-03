"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import Modal from "@/components/Modal";
import { Tenant } from "@/types";
import { Plus, Copy, Check, Building2, Search } from "lucide-react";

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
    <div>
      {/* Page header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-on-surface tracking-tight">Tenants</h1>
          <p className="text-sm text-on-neutral mt-1">Manage all healthcare tenants</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent text-white rounded-xl text-sm font-semibold hover:bg-primary transition-all duration-200 shadow-sm shadow-accent/20 hover:shadow-md hover:shadow-accent/30 hover:-translate-y-0.5"
        >
          <Plus size={18} />
          Add Tenant
        </button>
      </div>

      {/* Credentials success banner */}
      {credentials && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-emerald-800 mb-3 flex items-center gap-2">
            <Check size={16} className="text-emerald-600" />
            Tenant created successfully! Admin credentials:
          </h3>
          <div className="space-y-2 max-w-md">
            <div className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-emerald-100 shadow-sm">
              <div>
                <span className="text-xs text-on-neutral font-medium">Email</span>
                <p className="text-sm font-semibold text-on-surface">{credentials.email}</p>
              </div>
              <button
                onClick={() => handleCopy(credentials.email, "email")}
                className="p-2 rounded-lg hover:bg-neutral text-on-neutral transition-colors"
                title="Copy email"
              >
                {copiedField === "email" ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              </button>
            </div>
            <div className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-emerald-100 shadow-sm">
              <div>
                <span className="text-xs text-on-neutral font-medium">Password</span>
                <p className="text-sm font-semibold text-on-surface font-mono">{credentials.password}</p>
              </div>
              <button
                onClick={() => handleCopy(credentials.password, "password")}
                className="p-2 rounded-lg hover:bg-neutral text-on-neutral transition-colors"
                title="Copy password"
              >
                {copiedField === "password" ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              </button>
            </div>
          </div>
          <p className="text-xs text-on-neutral mt-3">
            Share these credentials with the tenant admin. They can log in and change their password.
          </p>
          <button
            onClick={() => setCredentials(null)}
            className="mt-3 text-xs text-emerald-700 font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <PageState loading={loading} error={error} onRetry={fetchData}>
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                    row.is_active
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${row.is_active ? "bg-emerald-500" : "bg-rose-500"}`} />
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
      </PageState>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); resetForm(); }} title="Add Tenant">
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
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
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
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
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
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
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
                placeholder="contact@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
                placeholder="+1 234 567 890"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface mb-1.5">Address</label>
            <textarea
              value={form.address}
              onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all resize-none"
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
              className="w-4 h-4 rounded border-border text-accent focus:ring-accent/20"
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
              className="px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-primary transition-all disabled:opacity-50 shadow-sm shadow-accent/20"
            >
              {submitting ? "Creating..." : "Create Tenant"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
