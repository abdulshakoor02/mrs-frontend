"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { PageTransition, Reveal } from "@/components/motion";
import { Patient } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

const inputClass =
  "w-full rounded-2xl border border-white/70 bg-white/55 px-4 py-2.5 text-sm text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] placeholder:text-on-neutral focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all";
const labelClass = "mb-1.5 block text-[13px] font-semibold text-on-surface";

export default function PatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const genderRef = useRef<HTMLSelectElement>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    blood_group: "",
    address: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_contact_relation: "",
    allergies: "",
    notes: "",
  });

  const fetchPatients = () => {
    api.get(`/patients?page=${page}&limit=20&search=${search}`).then((res) => {
      setPatients(res.data.data || []);
      setTotal(res.data.total || 0);
    }).catch(() => {
      setPatients([]);
      setTotal(0);
    });
  };

  useEffect(() => {
    fetchPatients();
  }, [page, search]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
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
        role: "patient",
        phone: form.phone,
      });
      const newUser = userRes.data.data;
      // Convert ISO date (YYYY-MM-DD) to RFC3339 for Go time.Time parsing
      const formatDate = (val: string) => val ? val + "T00:00:00Z" : undefined;
      // Read gender from DOM ref to catch programmatic/autofill changes that
      // bypass React's synthetic event system (e.g., password managers, QA automation)
      const actualGender = genderRef.current?.value ?? form.gender;
      await api.post("/patients", {
        user_id: newUser.id,
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        date_of_birth: formatDate(form.date_of_birth),
        gender: actualGender || undefined,
        blood_group: form.blood_group || undefined,
        address: form.address || undefined,
        allergies: form.allergies ? form.allergies.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
        emergency_contact: form.emergency_contact_name ? {
          name: form.emergency_contact_name,
          phone: form.emergency_contact_phone,
          relation: form.emergency_contact_relation,
        } : undefined,
        notes: form.notes || undefined,
      });
      setIsOpen(false);
      setForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        date_of_birth: "",
        gender: "",
        blood_group: "",
        address: "",
        emergency_contact_name: "",
        emergency_contact_phone: "",
        emergency_contact_relation: "",
        allergies: "",
        notes: "",
      });
      fetchPatients();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create patient");
    } finally {
      setLoading(false);
    }
  };
  const canAdd = user?.role !== "patient";

  return (
    <PageTransition>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.03em] text-on-surface md:text-[34px]">Patients</h1>
            <p className="text-sm text-on-neutral mt-1">Manage patient records and profiles</p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search patients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-white/70 bg-white/60 px-4 py-2.5 text-sm text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] placeholder:text-on-neutral focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all sm:w-64"
            />
            {canAdd && (
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15 }}
                onClick={() => setIsOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-all hover:bg-primary/90 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_16px_28px_-14px_rgba(10,50,42,0.7)]"
              >
                <Plus size={16} />
                Add Patient
              </motion.button>
            )}
          </div>
        </div>
        <Reveal>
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
        </Reveal>
        <Modal
          isOpen={isOpen}
          onClose={() => { setIsOpen(false); setError(""); }}
          title="Add Patient"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Date of Birth</label>
                <input name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Gender</label>
                <select name="gender" ref={genderRef} value={form.gender} onChange={handleChange} className={inputClass}>
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Blood Group</label>
                <input name="blood_group" value={form.blood_group} onChange={handleChange} placeholder="e.g. O+" className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Address</label>
              <input name="address" value={form.address} onChange={handleChange} className={inputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Emergency Name</label>
                <input name="emergency_contact_name" value={form.emergency_contact_name} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Emergency Phone</label>
                <input name="emergency_contact_phone" value={form.emergency_contact_phone} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Relation</label>
                <input name="emergency_contact_relation" value={form.emergency_contact_relation} onChange={handleChange} className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Allergies (comma separated)</label>
              <input name="allergies" value={form.allergies} onChange={handleChange} placeholder="e.g. Penicillin, Peanuts" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} className={inputClass} />
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  );
}
