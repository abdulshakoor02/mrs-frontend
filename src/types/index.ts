export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  phone?: string;
  email?: string;
  address?: string;
  logo_url?: string;
  stamp_url?: string;
  is_active: boolean;
  settings: TenantSettings;
  created_at: string;
}

export interface TenantSettings {
  timezone: string;
  currency: string;
  appointment_duration: number;
  working_hours: { start: string; end: string };
  working_days: string[];
  max_file_size_mb: number;
  allowed_file_types: string[];
}

export interface Patient {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  emergency_contact?: {
    name: string;
    phone: string;
    relation: string;
  };
  address?: string;
  notes?: string;
}

export interface DoctorProfile {
  id: string;
  user_id: string;
  name?: string;
  specialization?: string;
  qualification?: string;
  license_number?: string;
  consultation_fee?: number;
  available_slots?: { day: string; start: string; end: string }[];
  bio?: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  date: string;
  time_slot: { start: string; end: string };
  status: string;
  reason?: string;
  notes?: string;
  cancelled_reason?: string;
}

export interface Prescription {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_id?: string;
  diagnosis: string;
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    notes?: string;
  }[];
  advice?: string;
  follow_up_date?: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  items: {
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
  }[];
  subtotal: number;
  discount: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  status: string;
  paid_amount: number;
  payments?: {
    amount: number;
    method: string;
    reference?: string;
    paid_at: string;
    received_by: string;
  }[];
  due_date?: string;
}

export interface Report {
  id: string;
  patient_id: string;
  uploaded_by: string;
  title: string;
  type: string;
  description?: string;
  file_url: string;
  file_name: string;
  file_size: number;
  date?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
