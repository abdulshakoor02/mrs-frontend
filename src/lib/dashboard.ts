import { api } from "@/lib/api";

/* ──────────────────────────────────────────────────────────────
   MRS dashboard data layer.

   The API is intentionally defensive here:
   • empty list endpoints return `data: null` (not `[]`)
   • a failed section must never blank the whole dashboard
   • appointments store IDs, so we join patients/doctors client-side
   • the backend's "today" filter compares a date string to a stored
     timestamp, so we compute today's schedule from the fetched list
   ────────────────────────────────────────────────────────────── */

export const DEFAULT_CURRENCY = "AED";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no-show"
  | string;

export interface DoctorStatsRaw {
  today_appointments?: number;
  total_patients?: number;
  pending_prescriptions?: number;
  unpaid_invoices?: number;
  monthly_revenue?: number;
}

export interface PatientStatsRaw {
  upcoming_appointments?: number;
  total_visits?: number;
  prescriptions?: number;
  unpaid_invoices?: number;
  reports?: number;
}

interface RawPatient {
  id: string;
  user_id?: string;
  name?: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  notes?: string;
  created_at?: string;
}

interface RawDoctor {
  id: string;
  user_id?: string;
  name?: string;
  specialization?: string;
  qualification?: string;
}

interface RawAppointment {
  id: string;
  patient_id?: string;
  doctor_id?: string;
  date?: string;
  time_slot?: { start?: string; end?: string } | string;
  status?: string;
  reason?: string;
  notes?: string;
  created_at?: string;
}

interface RawPrescription {
  id: string;
  patient_id?: string;
  doctor_id?: string;
  diagnosis?: string;
  medications?: { name?: string; dosage?: string; frequency?: string; duration?: string }[];
  advice?: string;
  follow_up_date?: string;
  created_at?: string;
}

interface RawInvoice {
  id: string;
  invoice_number?: string;
  patient_id?: string;
  total?: number;
  paid_amount?: number;
  status?: string;
  due_date?: string;
  created_at?: string;
}

interface RawReport {
  id: string;
  patient_id?: string;
  title?: string;
  type?: string;
  description?: string;
  date?: string;
  created_at?: string;
}

export interface AppointmentView {
  id: string;
  patientId: string;
  patientName: string;
  patientInitials: string;
  doctorId: string;
  doctorName: string;
  date: string;
  dateKey: string;
  timeStart: string;
  timeEnd: string;
  status: AppointmentStatus;
  reason: string;
  notes: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  text: string;
  time: string;
  kind: "appointment" | "prescription" | "invoice" | "report";
}

export interface InsightItem {
  id: string;
  label: string;
  text: string;
  action: string;
  href: string;
}

export interface WeekPoint {
  dateKey: string;
  label: string;
  value: number;
}

export interface DoctorDashboardData {
  todayAppointments: AppointmentView[];
  upcomingAppointments: AppointmentView[];
  recentAppointments: AppointmentView[];
  week: WeekPoint[];
  kpis: {
    todayAppointments: number;
    totalPatients: number;
    prescriptions: number;
    unpaidInvoices: number;
    outstanding: number;
  };
  insights: InsightItem[];
  activity: ActivityItem[];
  degraded: boolean;
}

export interface PatientDashboardData {
  nextAppointment: AppointmentView | null;
  upcoming: AppointmentView[];
  medications: { name: string; dosage: string; frequency: string; duration: string; diagnosis: string }[];
  reports: RawReport[];
  invoices: RawInvoice[];
  week: WeekPoint[];
  kpis: {
    upcomingAppointments: number;
    totalVisits: number;
    prescriptions: number;
    unpaidInvoices: number;
    outstanding: number;
  };
  activity: ActivityItem[];
  degraded: boolean;
}

/* ── safe fetch helpers ─────────────────────────────────────── */

/* Short-lived cache: avoids refetching the same lists when the user hops
   between dashboard pages, which matters on the API's tight rate limit. */
const CACHE_TTL = 20_000;
const cache = new Map<string, { at: number; value: unknown }>();

function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL) return Promise.resolve(hit.value as T);
  return loader().then((value) => {
    cache.set(key, { at: Date.now(), value });
    return value;
  });
}

export function clearDashboardCache() {
  cache.clear();
}

async function getList<T>(url: string): Promise<{ items: T[]; ok: boolean }> {
  return cached(url, async () => {
    try {
      const res = await api.get(url);
      const data = res.data?.data;
      return { items: Array.isArray(data) ? data : [], ok: true };
    } catch {
      return { items: [], ok: false };
    }
  });
}

async function getData<T>(url: string): Promise<{ data: T | null; ok: boolean }> {
  return cached(url, async () => {
    try {
      const res = await api.get(url);
      return { data: (res.data?.data as T) ?? null, ok: true };
    } catch {
      return { data: null, ok: false };
    }
  });
}

/* ── formatting helpers ─────────────────────────────────────── */

export function initials(name?: string): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function toDateKey(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export function todayKey(): string {
  return toDateKey(new Date().toISOString());
}

export function parseTimeSlot(slot: RawAppointment["time_slot"]): { start: string; end: string } {
  if (slot && typeof slot === "object") {
    return { start: slot.start ?? "", end: slot.end ?? "" };
  }
  if (typeof slot === "string") {
    const [start, end] = slot.split("-");
    return { start: (start ?? "").trim(), end: (end ?? "").trim() };
  }
  return { start: "", end: "" };
}

export function formatCurrency(amount: number, currency = DEFAULT_CURRENCY): string {
  try {
    return new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  } catch {
    return `${currency} ${Math.round(amount || 0).toLocaleString("en-US")}`;
  }
}

export function formatDay(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function formatLongDay(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function relativeTime(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDay(value);
}

export function statusLabel(status?: string): string {
  switch ((status || "").toLowerCase()) {
    case "confirmed":
      return "Confirmed";
    case "pending":
      return "Pending";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    case "no-show":
      return "No-show";
    default:
      return status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown";
  }
}

export function statusClasses(status?: string): string {
  switch ((status || "").toLowerCase()) {
    case "confirmed":
      return "bg-success-tint text-success-text";
    case "pending":
      return "bg-warning-tint text-warning-text";
    case "completed":
      return "bg-accent-tint text-primary";
    case "cancelled":
    case "no-show":
      return "bg-danger-tint text-danger-text";
    default:
      return "bg-neutral text-on-neutral";
  }
}

export function statusTone(status?: string): "mint" | "amber" | "sky" | "rose" | "neutral" {
  switch ((status || "").toLowerCase()) {
    case "confirmed":
      return "mint";
    case "pending":
      return "amber";
    case "completed":
      return "sky";
    case "cancelled":
    case "no-show":
      return "rose";
    default:
      return "neutral";
  }
}

/* ── normalisers ────────────────────────────────────────────── */

function normalizeAppointments(
  raw: RawAppointment[],
  patients: RawPatient[],
  doctors: RawDoctor[],
  currentUserName?: string,
  currentUserId?: string
): AppointmentView[] {
  const patientByUser = new Map<string, RawPatient>();
  const patientById = new Map<string, RawPatient>();
  for (const p of patients) {
    if (p.user_id) patientByUser.set(p.user_id, p);
    patientById.set(p.id, p);
  }
  const doctorByUser = new Map<string, RawDoctor>();
  const doctorById = new Map<string, RawDoctor>();
  for (const d of doctors) {
    if (d.user_id) doctorByUser.set(d.user_id, d);
    doctorById.set(d.id, d);
  }

  return raw.map((a) => {
    const slot = parseTimeSlot(a.time_slot);
    const patient = patientByUser.get(a.patient_id ?? "") ?? patientById.get(a.patient_id ?? "");
    const doctor = doctorByUser.get(a.doctor_id ?? "") ?? doctorById.get(a.doctor_id ?? "");
    const patientName = patient?.name?.trim() || "Unnamed patient";
    const doctorName =
      doctor?.name?.trim() ||
      (a.doctor_id && a.doctor_id === currentUserId ? currentUserName : "") ||
      doctor?.specialization?.trim() ||
      "Unassigned doctor";
    return {
      id: a.id,
      patientId: a.patient_id ?? "",
      patientName,
      patientInitials: initials(patientName),
      doctorId: a.doctor_id ?? "",
      doctorName,
      date: a.date ?? "",
      dateKey: toDateKey(a.date),
      timeStart: slot.start,
      timeEnd: slot.end,
      status: (a.status || "pending").toLowerCase(),
      reason: a.reason?.trim() || "General consultation",
      notes: a.notes?.trim() || "",
      createdAt: a.created_at ?? a.date ?? "",
    };
  });
}

function buildWeek(appointments: AppointmentView[]): WeekPoint[] {
  const today = new Date();
  const points: WeekPoint[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = toDateKey(d.toISOString());
    points.push({
      dateKey: key,
      label: d.toLocaleDateString("en-GB", { weekday: "short" }),
      value: appointments.filter((a) => a.dateKey === key && a.status !== "cancelled").length,
    });
  }
  return points;
}

function buildActivity(
  appointments: AppointmentView[],
  prescriptions: RawPrescription[],
  invoices: RawInvoice[],
  reports: RawReport[]
): ActivityItem[] {
  const items: { item: ActivityItem; ts: number }[] = [];

  for (const a of appointments) {
    const ts = new Date(a.createdAt || a.date).getTime();
    if (Number.isNaN(ts)) continue;
    items.push({
      ts,
      item: {
        id: `appt-${a.id}`,
        text: `Appointment for ${a.patientName} · ${statusLabel(a.status).toLowerCase()}`,
        time: relativeTime(a.createdAt || a.date),
        kind: "appointment",
      },
    });
  }
  for (const p of prescriptions) {
    const ts = new Date(p.created_at ?? "").getTime();
    if (Number.isNaN(ts)) continue;
    items.push({
      ts,
      item: {
        id: `rx-${p.id}`,
        text: `Prescription issued${p.diagnosis ? ` · ${p.diagnosis}` : ""}`,
        time: relativeTime(p.created_at),
        kind: "prescription",
      },
    });
  }
  for (const inv of invoices) {
    const ts = new Date(inv.created_at ?? "").getTime();
    if (Number.isNaN(ts)) continue;
    items.push({
      ts,
      item: {
        id: `inv-${inv.id}`,
        text: `Invoice ${inv.invoice_number ?? inv.id} · ${(inv.status ?? "").toLowerCase()}`,
        time: relativeTime(inv.created_at),
        kind: "invoice",
      },
    });
  }
  for (const r of reports) {
    const ts = new Date(r.created_at ?? r.date ?? "").getTime();
    if (Number.isNaN(ts)) continue;
    items.push({
      ts,
      item: {
        id: `rep-${r.id}`,
        text: `Report uploaded · ${r.title ?? "Untitled"}`,
        time: relativeTime(r.created_at ?? r.date),
        kind: "report",
      },
    });
  }

  return items
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 6)
    .map((x) => x.item);
}

/* ── doctor dashboard ───────────────────────────────────────── */

export async function fetchDoctorDashboard(
  currentUser?: { id?: string; name?: string } | null
): Promise<DoctorDashboardData> {
  const [statsRes, apptRes, patRes, rxRes, invRes, repRes] = await Promise.all([
    getData<DoctorStatsRaw>("/dashboard/stats"),
    getList<RawAppointment>("/appointments?limit=100"),
    getList<RawPatient>("/patients?limit=100"),
    getList<RawPrescription>("/prescriptions?limit=100"),
    getList<RawInvoice>("/invoices?limit=100"),
    getList<RawReport>("/reports?limit=100"),
  ]);
  const docRes = apptRes.items.length
    ? await getList<RawDoctor>("/doctors?limit=100")
    : { items: [], ok: true };

  const appointments = normalizeAppointments(
    apptRes.items,
    patRes.items,
    docRes.items,
    currentUser?.name,
    currentUser?.id
  );

  const today = todayKey();
  const todayAppointments = appointments
    .filter((a) => a.dateKey === today && a.status !== "cancelled" && a.status !== "no-show")
    .sort((a, b) => a.timeStart.localeCompare(b.timeStart));

  const now = Date.now();
  const upcomingAppointments = appointments
    .filter((a) => {
      const ts = new Date(a.date).getTime();
      return ts >= now && a.status !== "cancelled" && a.status !== "no-show";
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const recentAppointments = [...appointments]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8);

  const unpaid = invRes.items.filter((i) => (i.status ?? "").toLowerCase() === "unpaid");
  const outstanding = unpaid.reduce(
    (sum, i) => sum + Math.max(0, Number(i.total ?? 0) - Number(i.paid_amount ?? 0)),
    0
  );

  const pendingToday = todayAppointments.filter((a) => a.status === "pending").length;

  const insights: InsightItem[] = [];
  if (unpaid.length > 0) {
    insights.push({
      id: "billing",
      label: "Billing follow-up",
      text: `${unpaid.length} unpaid invoice${unpaid.length === 1 ? "" : "s"} · ${formatCurrency(
        outstanding
      )} outstanding.`,
      action: "Open billing",
      href: "/dashboard/doctor/invoices",
    });
  }
  if (pendingToday > 0) {
    insights.push({
      id: "confirm",
      label: "Needs confirmation",
      text: `${pendingToday} appointment${pendingToday === 1 ? "" : "s"} today still awaiting confirmation.`,
      action: "Review schedule",
      href: "/dashboard/doctor/appointments",
    });
  }
  if (todayAppointments.length === 0) {
    insights.push({
      id: "clear",
      label: "Schedule is clear",
      text: "No appointments are booked for today. Open the schedule to add one.",
      action: "Open schedule",
      href: "/dashboard/doctor/appointments",
    });
  }
  if (insights.length < 2) {
    insights.push({
      id: "reports",
      label: "Documents",
      text: repRes.items.length
        ? `${repRes.items.length} report${repRes.items.length === 1 ? "" : "s"} on file for your clinic.`
        : "No reports have been uploaded yet.",
      action: "View reports",
      href: "/dashboard/doctor/reports",
    });
  }

  return {
    todayAppointments,
    upcomingAppointments,
    recentAppointments,
    week: buildWeek(appointments),
    kpis: {
      todayAppointments: todayAppointments.length,
      totalPatients: statsRes.data?.total_patients ?? patRes.items.length,
      prescriptions: rxRes.items.length,
      unpaidInvoices: unpaid.length,
      outstanding,
    },
    insights: insights.slice(0, 2),
    activity: buildActivity(appointments, rxRes.items, invRes.items, repRes.items),
    degraded: !statsRes.ok && !apptRes.ok && !patRes.ok,
  };
}

/* ── patient dashboard ──────────────────────────────────────── */

export async function fetchPatientDashboard(
  currentUser?: { id?: string; name?: string } | null
): Promise<PatientDashboardData> {
  const [statsRes, apptRes, rxRes, invRes, repRes] = await Promise.all([
    getData<PatientStatsRaw>("/dashboard/stats"),
    getList<RawAppointment>("/appointments?limit=100"),
    getList<RawPrescription>("/prescriptions?limit=100"),
    getList<RawInvoice>("/invoices?limit=100"),
    getList<RawReport>("/reports?limit=100"),
  ]);
  const docRes = apptRes.items.length
    ? await getList<RawDoctor>("/doctors?limit=100")
    : { items: [], ok: true };

  const appointments = normalizeAppointments(
    apptRes.items,
    [],
    docRes.items,
    currentUser?.name,
    currentUser?.id
  ).map((a) => ({
    ...a,
    patientName: currentUser?.name?.trim() || "You",
    patientInitials: initials(currentUser?.name || "You"),
  }));

  const now = Date.now();
  const upcoming = appointments
    .filter((a) => {
      const ts = new Date(a.date).getTime();
      return ts >= now && a.status !== "cancelled" && a.status !== "no-show";
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const unpaid = invRes.items.filter((i) => (i.status ?? "").toLowerCase() === "unpaid");
  const outstanding = unpaid.reduce(
    (sum, i) => sum + Math.max(0, Number(i.total ?? 0) - Number(i.paid_amount ?? 0)),
    0
  );

  const medications = rxRes.items
    .flatMap((p) =>
      (p.medications ?? []).map((m) => ({
        name: m.name?.trim() || "Medication",
        dosage: m.dosage?.trim() || "",
        frequency: m.frequency?.trim() || "",
        duration: m.duration?.trim() || "",
        diagnosis: p.diagnosis?.trim() || "",
      }))
    )
    .slice(0, 6);

  return {
    nextAppointment: upcoming[0] ?? null,
    upcoming,
    medications,
    reports: repRes.items,
    invoices: invRes.items,
    week: buildWeek(appointments),
    kpis: {
      upcomingAppointments: upcoming.length,
      totalVisits: statsRes.data?.total_visits ?? appointments.length,
      prescriptions: rxRes.items.length,
      unpaidInvoices: unpaid.length,
      outstanding,
    },
    activity: buildActivity(appointments, rxRes.items, invRes.items, repRes.items),
    degraded: !statsRes.ok && !apptRes.ok,
  };
}
