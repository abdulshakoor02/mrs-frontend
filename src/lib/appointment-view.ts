import type { Appointment, DoctorProfile, Patient } from "@/types";
import { initials, toDateKey, type AppointmentView } from "@/lib/dashboard";

/**
 * Convert a raw `/appointments` record into the view model the Glass Studio
 * board and dashboard use. The API returns patient/doctor IDs, so we join the
 * fetched lookups; missing records fall back to an honest placeholder instead
 * of dropping the card.
 */
export function normalizeAppointmentView(
  appointment: Appointment,
  patients: Patient[],
  doctors: DoctorProfile[]
): AppointmentView {
  const patient =
    patients.find((p) => p.user_id === appointment.patient_id) ??
    patients.find((p) => p.id === appointment.patient_id);
  const doctor =
    doctors.find((d) => d.user_id === appointment.doctor_id) ??
    doctors.find((d) => d.id === appointment.doctor_id);

  const patientName = patient?.name?.trim() || "Unnamed patient";
  const doctorName =
    doctor?.name?.trim() || doctor?.specialization?.trim() || "Unassigned doctor";

  return {
    id: appointment.id,
    patientId: appointment.patient_id,
    patientName,
    patientInitials: initials(patientName),
    doctorId: appointment.doctor_id,
    doctorName,
    date: appointment.date,
    dateKey: toDateKey(appointment.date),
    timeStart: appointment.time_slot?.start ?? "",
    timeEnd: appointment.time_slot?.end ?? "",
    status: (appointment.status || "pending").toLowerCase(),
    reason: appointment.reason?.trim() || "General consultation",
    notes: appointment.notes?.trim() || "",
    createdAt: appointment.date,
  };
}
