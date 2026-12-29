"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import PageState from "@/components/PageState";
import Modal from "@/components/Modal";
import { PageTransition, Reveal } from "@/components/motion";
import { Invoice, Patient } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

const statusColors: Record<string, string> = {
  unpaid: "bg-warning-tint text-warning-text",
  paid: "bg-success-tint text-success-text",
  cancelled: "bg-danger-tint text-danger-text",
};

const fieldClass =
  "w-full rounded-2xl border border-white/70 bg-white/55 px-4 py-2.5 text-sm text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] placeholder:text-on-neutral focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all";

export default function InvoicesPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Invoice[]>([]);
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
    invoice_number: "",
    items: [{ description: "", quantity: 1, unit_price: 0 }],
    discount: 0,
    tax_rate: 0,
    due_date: "",
    notes: "",
  });

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/invoices?page=${page}&limit=20`);
      setItems(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load invoices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const canAdd = user?.role === "admin" || user?.role === "doctor" || user?.role === "receptionist";

  useEffect(() => {
    if (isOpen) {
      api.get("/patients?limit=100").then((res) => setPatients(res.data.data || []));
    }
  }, [isOpen]);

  const resetForm = () => {
    setForm({
      patient_id: "",
      invoice_number: "",
      items: [{ description: "", quantity: 1, unit_price: 0 }],
      discount: 0,
      tax_rate: 0,
      due_date: "",
      notes: "",
    });
    setFormError(null);
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, { description: "", quantity: 1, unit_price: 0 }],
    }));
  };

  const removeItem = (index: number) => {
    const items = form.items.filter((_, i) => i !== index);
    setForm((prev) => ({
      ...prev,
      items: items.length ? items : [{ description: "", quantity: 1, unit_price: 0 }],
    }));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const items = [...form.items];
    items[index] = { ...items[index], [field]: value };
    setForm((prev) => ({ ...prev, items }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || form.items.some((item) => !item.description.trim())) {
      setFormError("Please fill in all required fields.");
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const payload = {
        patient_id: form.patient_id,
        items: form.items.map((item) => ({
          description: item.description,
          quantity: Number(item.quantity) || 1,
          unit_price: Number(item.unit_price) || 0,
        })),
        discount: Number(form.discount) || 0,
        tax_rate: Number(form.tax_rate) || 0,
        due_date: form.due_date || undefined,
        notes: form.notes || undefined,
      };
      await api.post("/invoices", payload);
      setIsOpen(false);
      resetForm();
      fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to create invoice.");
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
            <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.03em] text-on-surface md:text-[34px]">Invoices</h1>
            <p className="text-sm text-on-neutral mt-1">Manage billing and payments</p>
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
              Add Invoice
            </motion.button>
          )}
        </div>

        <PageState loading={loading} error={error} onRetry={fetchData}>
          <Reveal>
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
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[row.status] || "bg-white/55 text-on-neutral"}`}>
                      {row.status}
                    </span>
                  ),
                },
                {
                  key: "due_date",
                  header: "Due Date",
                  render: (row) => (row.due_date ? new Date(row.due_date).toLocaleDateString() : "-"),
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

        <Modal isOpen={isOpen} onClose={() => { setIsOpen(false); resetForm(); }} title="Add Invoice" maxWidth="max-w-2xl">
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
                name="patient_id"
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
              <label className="block text-sm font-semibold text-on-surface mb-1.5">Invoice Items</label>
              <div className="space-y-3">
                {form.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-12 sm:col-span-4">
                      <input
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => updateItem(idx, "description", e.target.value)}
                        className={fieldClass}
                        required
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-2">
                      <input
                        type="number"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) => updateItem(idx, "quantity", parseInt(e.target.value) || 1)}
                        min="1"
                        className={fieldClass}
                        required
                      />
                    </div>
                    <div className="col-span-4 sm:col-span-3">
                      <input
                        type="number"
                        placeholder="Price"
                        value={item.unit_price}
                        onChange={(e) => updateItem(idx, "unit_price", parseFloat(e.target.value) || 0)}
                        min="0"
                        step="0.01"
                        className={fieldClass}
                        required
                      />
                    </div>
                    <div className="col-span-3 sm:col-span-2">
                      <span className="text-sm font-semibold text-on-surface">
                        ${(item.unit_price * (Number(item.quantity) || 1)).toFixed(2)}
                      </span>
                    </div>
                    <div className="col-span-1 flex justify-end sm:justify-start">
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="grid h-9 w-9 place-items-center rounded-full text-danger transition-colors hover:bg-danger-tint"
                        title="Remove item"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addItem}
                className="mt-2 text-sm text-primary hover:text-accent font-semibold hover:underline transition-colors"
              >
                + Add Item
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1.5">Discount</label>
                <input
                  type="number"
                  value={form.discount}
                  onChange={(e) => setForm((prev) => ({ ...prev, discount: parseFloat(e.target.value) || 0 }))}
                  min="0"
                  step="0.01"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1.5">Tax Rate (%)</label>
                <input
                  type="number"
                  value={form.tax_rate}
                  onChange={(e) => setForm((prev) => ({ ...prev, tax_rate: parseFloat(e.target.value) || 0 }))}
                  min="0"
                  step="0.1"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-1.5">Due Date</label>
                <input
                  type="date"
                  value={form.due_date}
                  onChange={(e) => setForm((prev) => ({ ...prev, due_date: e.target.value }))}
                  className={fieldClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                className={`${fieldClass} resize-none`}
                rows={3}
                placeholder="Additional notes..."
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
                {submitting ? "Creating..." : "Create Invoice"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
