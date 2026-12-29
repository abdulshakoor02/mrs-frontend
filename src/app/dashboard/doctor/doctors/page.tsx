"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { PageTransition, Reveal } from "@/components/motion";
import { DoctorProfile } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

const inputClass =
  "w-full rounded-2xl border border-white/70 bg-white/55 px-4 py-2.5 text-sm text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] placeholder:text-on-neutral focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all";
const labelClass = "mb-1.5 block text-[13px] font-semibold text-on-surface";

export default function DoctorsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<DoctorProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    specialization: "",
    qualification: "",
    license_number: "",
    consultation_fee: "",
  });

  const fetchDoctors = () => {
    api.get(`/doctors?page=${page}&limit=20`).then((res) => {
      setItems(res.data.data || []);
      setTotal(res.data.total || 0);
    }).catch(() => {
      setItems([]);
      setTotal(0);
    });
  };

  useEffect(() => {
    fetchDoctors();
  }, [page]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const userRes = await api.post("/users", {
        name: form.name,
        email: form.email,
        password: form.password,
        role: "doctor",
        phone: form.phone,
      });
      const newUser = userRes.data.data;
      await api.post("/doctors", {
        user_id: newUser.id,
        specialization: form.specialization,
        qualification: form.qualification,
        license_number: form.license_number,
        consultation_fee: parseFloat(form.consultation_fee) || 0,
      });
      setIsOpen(false);
      setForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        specialization: "",
        qualification: "",
        license_number: "",
        consultation_fee: "",
      });
      fetchDoctors();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create doctor");
    } finally {
      setLoading(false);
    }
  };

  const canAdd = user?.role === "admin" || user?.role === "super_admin";

  return (
    <PageTransition>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.03em] text-on-surface md:text-[34px]">Doctors</h1>
            <p className="text-sm text-on-neutral mt-1">Manage the medical team and specialties</p>
          </div>
          {canAdd && (
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-all hover:bg-primary/90 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_16px_28px_-14px_rgba(10,50,42,0.7)] sm:self-auto"
            >
              <Plus size={16} />
              Add Doctor
            </motion.button>
          )}
        </div>
        <Reveal>
          <DataTable
            columns={[
              { key: "name", header: "Name" },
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
        </Reveal>
        <Modal
          isOpen={isOpen}
          onClose={() => { setIsOpen(false); setError(""); }}
          title="Add Doctor"
          onSubmit={handleSubmit}
          submitDisabled={loading}
        >
          <div className="space-y-4">
            {error && (
              <p className="rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm font-medium text-danger-text">
                {error}
              </p>
            )}
            <div>
              <label className={labelClass}>Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} required className={inputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Email</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Password</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} required className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className={inputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Specialization</label>
                <input name="specialization" value={form.specialization} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Qualification</label>
                <input name="qualification" value={form.qualification} onChange={handleChange} className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>License Number</label>
                <input name="license_number" value={form.license_number} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Consultation Fee</label>
                <input name="consultation_fee" type="number" value={form.consultation_fee} onChange={handleChange} className={inputClass} />
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  );
}
