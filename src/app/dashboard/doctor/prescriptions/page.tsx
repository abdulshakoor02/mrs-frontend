"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { PageTransition, Reveal } from "@/components/motion";
import { Prescription, DoctorProfile, Patient, Appointment } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Trash2 } from "lucide-react";

const inputClass =
  "w-full rounded-2xl border border-white/70 bg-white/55 px-4 py-2.5 text-sm text-on-surface shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] placeholder:text-on-neutral focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all disabled:cursor-not-allowed disabled:opacity-50";
const labelClass = "mb-1.5 block text-[13px] font-semibold text-on-surface";

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Prescription[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [form, setForm] = useState({
    patient_id: "",
    doctor_id: "",
    appointment_id: "",
    diagnosis: "",
    advice: "",
    follow_up_date: "",
    medications: [{ name: "", dosage: "", frequency: "", duration: "", notes: "" }],
  });

  const fetchPrescriptions = () => {
    api.get(`/prescriptions?page=${page}&limit=20`).then((res) => {
      setItems(res.data.data || []);
      setTotal(res.data.total || 0);
    }).catch(() => {
      setItems([]);
      setTotal(0);
    });
  };

  useEffect(() => {
    fetchPrescriptions();
  }, [page]);

  useEffect(() => {
    if (isOpen) {
      api.get("/doctors?limit=100").then((res) => {
        const docs: DoctorProfile[] = res.data.data || [];
        setDoctors(docs);
        if (user?.role === "doctor") {
          const me = docs.find((d) => d.user_id === user.id);
          if (me) {
            setForm((f) => ({ ...f, doctor_id: me.user_id }));
          }
        }
      }).catch(() => setDoctors([]));
      api.get("/patients?limit=100").then((res) => setPatients(res.data.data || [])).catch(() => setPatients([]));
      setAppointments([]);
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (form.patient_id) {
      api
        .get(`/appointments?patient_id=${form.patient_id}&limit=20`)
        .then((res) => setAppointments(Array.isArray(res.data.data) ? res.data.data : []))
        .catch(() => setAppointments([]));
    } else {
      setAppointments([]);
    }
  }, [form.patient_id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleMedChange = (index: number, field: string, value: string) => {
    const meds = [...form.medications];
    meds[index] = { ...meds[index], [field]: value };
    setForm({ ...form, medications: meds });
  };

  const addMed = () => {
    setForm({
      ...form,
      medications: [...form.medications, { name: "", dosage: "", frequency: "", duration: "", notes: "" }],
    });
  };

  const removeMed = (index: number) => {
    const meds = form.medications.filter((_, i) => i !== index);
    setForm({ ...form, medications: meds.length ? meds : [{ name: "", dosage: "", frequency: "", duration: "", notes: "" }] });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const payload: any = {
        patient_id: form.patient_id,
        doctor_id: form.doctor_id,
        diagnosis: form.diagnosis,
        medications: form.medications.filter((m) => m.name.trim()),
        advice: form.advice || undefined,
        follow_up_date: form.follow_up_date || undefined,
      };
      if (form.appointment_id) {
        payload.appointment_id = form.appointment_id;
      }
      await api.post("/prescriptions", payload);
      setIsOpen(false);
      setForm({
        patient_id: "",
        doctor_id: user?.role === "doctor" ? (doctors.find((d) => d.user_id === user.id)?.user_id || "") : "",
        appointment_id: "",
        diagnosis: "",
        advice: "",
        follow_up_date: "",
        medications: [{ name: "", dosage: "", frequency: "", duration: "", notes: "" }],
      });
      fetchPrescriptions();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create prescription");
    } finally {
      setLoading(false);
    }
  };

  const canAdd = user?.role === "doctor" || user?.role === "admin";

  return (
    <PageTransition>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-[30px] font-bold leading-tight tracking-[-0.03em] text-on-surface md:text-[34px]">Prescriptions</h1>
            <p className="text-sm text-on-neutral mt-1">Create and review patient prescriptions</p>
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
              Add Prescription
            </motion.button>
          )}
        </div>
        <Reveal>
          <DataTable
            columns={[
              { key: "diagnosis", header: "Diagnosis" },
              {
                key: "medications",
                header: "Medications",
                render: (row) =>
                  (row.medications ?? []).map((m) => m?.name).filter(Boolean).join(", ") || "—",
              },
              { key: "advice", header: "Advice" },
              {
                key: "follow_up_date",
                header: "Follow Up",
                render: (row) => (row.follow_up_date ? new Date(row.follow_up_date).toLocaleDateString() : "-"),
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
          title="Add Prescription"
          onSubmit={handleSubmit}
          submitDisabled={loading}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            {error && (
              <p className="rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm font-medium text-danger-text">
                {error}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Patient</label>
                <select name="patient_id" value={form.patient_id} onChange={handleChange} required className={inputClass}>
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.id || p.user_id} value={p.user_id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Doctor</label>
                <select name="doctor_id" value={form.doctor_id} onChange={handleChange} required disabled={user?.role === "doctor"} className={inputClass}>
                  <option value="">Select doctor</option>
                  {doctors.map((d) => (
                    <option key={d.user_id} value={d.user_id}>
                      {d.name || d.specialization}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Related Appointment (optional)</label>
              <select name="appointment_id" value={form.appointment_id} onChange={handleChange} className={inputClass}>
                <option value="">None</option>
                {appointments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {new Date(a.date).toLocaleDateString()} {a.time_slot?.start} - {a.time_slot?.end}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Diagnosis</label>
              <input name="diagnosis" value={form.diagnosis} onChange={handleChange} required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Medications</label>
              <div className="space-y-2">
                {form.medications.map((med, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-12 sm:col-span-3">
                      <input placeholder="Name" value={med.name} onChange={(e) => handleMedChange(idx, "name", e.target.value)} className={inputClass} />
                    </div>
                    <div className="col-span-6 sm:col-span-2">
                      <input placeholder="Dosage" value={med.dosage} onChange={(e) => handleMedChange(idx, "dosage", e.target.value)} className={inputClass} />
                    </div>
                    <div className="col-span-6 sm:col-span-2">
                      <input placeholder="Frequency" value={med.frequency} onChange={(e) => handleMedChange(idx, "frequency", e.target.value)} className={inputClass} />
                    </div>
                    <div className="col-span-6 sm:col-span-2">
                      <input placeholder="Duration" value={med.duration} onChange={(e) => handleMedChange(idx, "duration", e.target.value)} className={inputClass} />
                    </div>
                    <div className="col-span-6 sm:col-span-2">
                      <input placeholder="Notes" value={med.notes} onChange={(e) => handleMedChange(idx, "notes", e.target.value)} className={inputClass} />
                    </div>
                    <div className="col-span-12 flex justify-end sm:col-span-1">
                      <button
                        type="button"
                        onClick={() => removeMed(idx)}
                        className="grid h-9 w-9 place-items-center rounded-full text-danger transition-colors hover:bg-danger-tint"
                        title="Remove medication"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addMed}
                className="mt-2 text-sm text-primary hover:text-accent font-semibold transition-colors"
              >
                + Add Medication
              </button>
            </div>
            <div>
              <label className={labelClass}>Advice</label>
              <textarea name="advice" value={form.advice} onChange={handleChange} rows={2} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Follow-up Date</label>
              <input name="follow_up_date" type="date" value={form.follow_up_date} onChange={handleChange} className={inputClass} />
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  );
}
