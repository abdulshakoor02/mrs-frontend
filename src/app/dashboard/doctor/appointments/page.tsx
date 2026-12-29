"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { PageTransition, Reveal } from "@/components/motion";
import { Appointment, DoctorProfile, Patient } from "@/types";
import AppointmentBoard from "@/components/dashboard/AppointmentBoard";
import { normalizeAppointmentView } from "@/lib/appointment-view";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

const statusColors: Record<string, string> = {
  pending: "bg-warning-tint text-warning-text",
  confirmed: "bg-success-tint text-success-text",
  completed: "bg-accent-tint text-primary",
  cancelled: "bg-danger-tint text-danger-text",
  "no-show": "bg-danger-tint text-danger-text",
};

const inputClass =
  "w-full px-3 py-2 rounded-xl border border-border bg-surface text-sm text-on-surface placeholder:text-on-neutral/60 focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed";
const labelClass = "block text-sm font-medium text-on-neutral mb-1.5";

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [slots, setSlots] = useState<{ start: string; end: string }[]>([]);

  const [form, setForm] = useState({
    doctor_id: "",
    patient_id: "",
    date: "",
    time_slot: "",
    reason: "",
  });

  const [boardView, setBoardView] = useState(false);
  const [doctorsAll, setDoctorsAll] = useState<DoctorProfile[]>([]);
  const [patientsAll, setPatientsAll] = useState<Patient[]>([]);

  const fetchAppointments = () => {
    api.get(`/appointments?page=${page}&limit=20`).then((res) => {
      setAppointments(res.data.data || []);
      setTotal(res.data.total || 0);
    }).catch(() => {
      setAppointments([]);
      setTotal(0);
    });
  };

  // Board needs patient/doctor names for the cards; fetch the lookups once on
  // mount so the first board render already has names (the dashboard uses the
  // same cached requests from src/lib/dashboard.ts).
  useEffect(() => {
    api.get("/doctors?limit=100").then((r) => setDoctorsAll(r.data.data || [])).catch(() => {});
    if (user?.role !== "patient") {
      api.get("/patients?limit=100").then((r) => setPatientsAll(r.data.data || [])).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    fetchAppointments();
  }, [page]);

  useEffect(() => {
    if (isOpen) {
      api.get("/doctors?limit=100")
        .then((res) => setDoctors(res.data.data || []))
        .catch(() => setDoctors([]));
      if (user?.role !== "patient") {
        api.get("/patients?limit=100")
          .then((res) => setPatients(res.data.data || []))
          .catch(() => setPatients([]));
      }
      setSlots([]);
    }
  }, [isOpen, user]);

  useEffect(() => {
    if (form.doctor_id && form.date) {
      api
        .get(`/appointments/available-slots?doctor_id=${form.doctor_id}&date=${form.date}`)
        .then((res) => setSlots(res.data.available_slots))
        .catch(() => setSlots([]));
    } else {
      setSlots([]);
    }
  }, [form.doctor_id, form.date]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const selectedSlot = slots.find((s) => s.start === form.time_slot);
      if (!selectedSlot) {
        setError("Please select a time slot");
        setLoading(false);
        return;
      }
      await api.post("/appointments", {
        doctor_id: form.doctor_id,
        patient_id: user?.role === "patient" ? user.id : form.patient_id,
        date: form.date,
        time_slot: { start: selectedSlot.start, end: selectedSlot.end },
        reason: form.reason,
      });
      setIsOpen(false);
      setForm({ doctor_id: "", patient_id: "", date: "", time_slot: "", reason: "" });
      fetchAppointments();
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError(err.response?.data?.message || "Slot unavailable");
      } else {
        setError(err.response?.data?.message || "Failed to book appointment");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-on-surface tracking-tight">Appointments</h1>
            <p className="text-sm text-on-neutral mt-1">Schedule and manage patient visits</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="inline-flex rounded-full border border-white/60 bg-white/50 p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setBoardView(false)}
                aria-pressed={!boardView}
                className={`h-8 rounded-full px-3 text-xs font-semibold transition-colors ${
                  !boardView ? "bg-primary text-primary-foreground" : "text-on-neutral hover:text-on-surface"
                }`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => setBoardView(true)}
                aria-pressed={boardView}
                className={`h-8 rounded-full px-3 text-xs font-semibold transition-colors ${
                  boardView ? "bg-primary text-primary-foreground" : "text-on-neutral hover:text-on-surface"
                }`}
              >
                Board
              </button>
            </div>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow transition-all hover:bg-primary/90"
            >
              <Plus size={16} />
              Book Appointment
            </motion.button>
          </div>
        </div>
        {boardView ? (
          <Reveal>
            <AppointmentBoard
              appointments={appointments.map((a) =>
                normalizeAppointmentView(a, patientsAll, doctorsAll)
              )}
              onAppointmentChange={(updated) =>
                setAppointments((prev) =>
                  prev.map((a) => (a.id === updated.id ? { ...a, status: updated.status } : a))
                )
              }
              showDate
            />
          </Reveal>
        ) : (
        <Reveal>
          <DataTable
            columns={[
              { key: "date", header: "Date", render: (row) => new Date(row.date).toLocaleDateString() },
              { key: "time_slot", header: "Time", render: (row) => `${row.time_slot.start} - ${row.time_slot.end}` },
              { key: "reason", header: "Reason" },
              {
                key: "status",
                header: "Status",
                render: (row) => (
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[row.status] || "bg-neutral text-on-neutral"}`}>
                    {row.status}
                  </span>
                ),
              },
            ]}
            data={appointments}
            total={total}
            page={page}
            limit={20}
            onPageChange={setPage}
          />
        </Reveal>
        )}
        <Modal
          isOpen={isOpen}
          onClose={() => { setIsOpen(false); setError(""); }}
          title="Book Appointment"
          onSubmit={handleSubmit}
          submitDisabled={loading}
        >
          <div className="space-y-4">
            {error && (
              <p className="p-3 rounded-xl bg-danger-tint text-danger-text text-sm font-medium">
                {error}
              </p>
            )}
            <div>
              <label className={labelClass}>Doctor</label>
              <select name="doctor_id" value={form.doctor_id} onChange={handleChange} required className={inputClass}>
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d.user_id} value={d.user_id}>
                    {d.name || d.specialization} ({d.specialization})
                  </option>
                ))}
              </select>
            </div>
            {user?.role !== "patient" && (
              <div>
                <label className={labelClass}>Patient</label>
                <select name="patient_id" value={form.patient_id} onChange={handleChange} required className={inputClass}>
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.user_id} value={p.user_id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Date</label>
                <input name="date" type="date" value={form.date} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Time Slot</label>
                <select name="time_slot" value={form.time_slot} onChange={handleChange} required disabled={!slots.length} className={inputClass}>
                  <option value="">{slots.length ? "Select slot" : "No slots available"}</option>
                  {slots.map((s) => (
                    <option key={s.start} value={s.start}>
                      {s.start} - {s.end}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Reason</label>
              <textarea name="reason" value={form.reason} onChange={handleChange} rows={3} className={inputClass} />
            </div>
          </div>
        </Modal>
      </div>
    </PageTransition>
  );
}
