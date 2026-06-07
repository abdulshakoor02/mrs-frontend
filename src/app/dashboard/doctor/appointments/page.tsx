"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { Appointment, DoctorProfile, Patient } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

const statusColors: Record<string, string> = {
  pending: "bg-[#FFF7E6] text-[#8B5E00]",
  confirmed: "bg-[#E6F9EF] text-[#0D7A45]",
  completed: "bg-[#E3F2FD] text-[#0056B3]",
  cancelled: "bg-[#FDE8E8] text-[#A51B2A]",
  "no-show": "bg-[#FDE8E8] text-[#A51B2A]",
};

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

  const fetchAppointments = () => {
    api.get(`/appointments?page=${page}&limit=20`).then((res) => {
      setAppointments(res.data.data || []);
      setTotal(res.data.total || 0);
    }).catch(() => {
      setAppointments([]);
      setTotal(0);
    });
  };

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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#003366]">Appointments</h1>
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#0056B3] text-white hover:bg-[#003366] text-sm font-medium"
        >
          <Plus size={16} />
          Book Appointment
        </button>
      </div>
      <DataTable
        columns={[
          { key: "date", header: "Date", render: (row) => new Date(row.date).toLocaleDateString() },
          { key: "time_slot", header: "Time", render: (row) => `${row.time_slot.start} - ${row.time_slot.end}` },
          { key: "reason", header: "Reason" },
          {
            key: "status",
            header: "Status",
            render: (row) => (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[row.status] || "bg-gray-100"}`}>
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
      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(""); }}
        title="Book Appointment"
        onSubmit={handleSubmit}
        submitDisabled={loading}
      >
        <div className="space-y-4">
          {error && <p className="text-[#DC3545] text-sm">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Doctor</label>
            <select name="doctor_id" value={form.doctor_id} onChange={handleChange} required className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]">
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
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Date</label>
              <input name="date" type="date" value={form.date} onChange={handleChange} required className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Time Slot</label>
              <select name="time_slot" value={form.time_slot} onChange={handleChange} required disabled={!slots.length} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF] disabled:opacity-50">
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
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Reason</label>
            <textarea name="reason" value={form.reason} onChange={handleChange} rows={3} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
