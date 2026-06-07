"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { Prescription, DoctorProfile, Patient, Appointment } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus, Trash2 } from "lucide-react";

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
        .then((res) => setAppointments(res.data.data))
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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#003366]">Prescriptions</h1>
        {canAdd && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#0056B3] text-white hover:bg-[#003366] text-sm font-medium"
          >
            <Plus size={16} />
            Add Prescription
          </button>
        )}
      </div>
      <DataTable
        columns={[
          { key: "diagnosis", header: "Diagnosis" },
          {
            key: "medications",
            header: "Medications",
            render: (row) => row.medications.map((m: any) => m.name).join(", "),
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
      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(""); }}
        title="Add Prescription"
        onSubmit={handleSubmit}
        submitDisabled={loading}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {error && <p className="text-[#DC3545] text-sm">{error}</p>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Patient</label>
              <select name="patient_id" value={form.patient_id} onChange={handleChange} required className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]">
                <option value="">Select patient</option>
                {patients.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Doctor</label>
              <select name="doctor_id" value={form.doctor_id} onChange={handleChange} required disabled={user?.role === "doctor"} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF] disabled:opacity-50">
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
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Related Appointment (optional)</label>
            <select name="appointment_id" value={form.appointment_id} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]">
              <option value="">None</option>
              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  {new Date(a.date).toLocaleDateString()} {a.time_slot?.start} - {a.time_slot?.end}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Diagnosis</label>
            <input name="diagnosis" value={form.diagnosis} onChange={handleChange} required className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Medications</label>
            <div className="space-y-2">
              {form.medications.map((med, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-3">
                    <input placeholder="Name" value={med.name} onChange={(e) => handleMedChange(idx, "name", e.target.value)} className="w-full px-2 py-1.5 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF] text-sm" />
                  </div>
                  <div className="col-span-2">
                    <input placeholder="Dosage" value={med.dosage} onChange={(e) => handleMedChange(idx, "dosage", e.target.value)} className="w-full px-2 py-1.5 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF] text-sm" />
                  </div>
                  <div className="col-span-2">
                    <input placeholder="Frequency" value={med.frequency} onChange={(e) => handleMedChange(idx, "frequency", e.target.value)} className="w-full px-2 py-1.5 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF] text-sm" />
                  </div>
                  <div className="col-span-2">
                    <input placeholder="Duration" value={med.duration} onChange={(e) => handleMedChange(idx, "duration", e.target.value)} className="w-full px-2 py-1.5 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF] text-sm" />
                  </div>
                  <div className="col-span-2">
                    <input placeholder="Notes" value={med.notes} onChange={(e) => handleMedChange(idx, "notes", e.target.value)} className="w-full px-2 py-1.5 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF] text-sm" />
                  </div>
                  <div className="col-span-1">
                    <button
                      type="button"
                      onClick={() => removeMed(idx)}
                      className="p-1.5 text-[#DC3545] hover:bg-[#FDE8E8] rounded-[6px]"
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
              className="mt-2 text-sm text-[#0056B3] hover:text-[#003366] font-medium"
            >
              + Add Medication
            </button>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Advice</label>
            <textarea name="advice" value={form.advice} onChange={handleChange} rows={2} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Follow-up Date</label>
            <input name="follow_up_date" type="date" value={form.follow_up_date} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
