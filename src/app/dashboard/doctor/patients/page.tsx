"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { Patient } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#003366]">Patients</h1>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search patients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]"
          />
          {canAdd && (
            <button
              onClick={() => setIsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#0056B3] text-white hover:bg-[#003366] text-sm font-medium"
            >
              <Plus size={16} />
              Add Patient
            </button>
          )}
        </div>
      </div>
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
      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(""); }}
        title="Add Patient"
        onSubmit={handleSubmit}
        submitDisabled={loading}
      >
        <div className="space-y-4">
          {error && <p className="text-[#DC3545] text-sm">{error}</p>}
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} required className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} required className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Password</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} required className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Date of Birth</label>
              <input name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Gender</label>
              <select name="gender" ref={genderRef} value={form.gender} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]">
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Blood Group</label>
              <input name="blood_group" value={form.blood_group} onChange={handleChange} placeholder="e.g. O+" className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Address</label>
            <input name="address" value={form.address} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Emergency Name</label>
              <input name="emergency_contact_name" value={form.emergency_contact_name} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Emergency Phone</label>
              <input name="emergency_contact_phone" value={form.emergency_contact_phone} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Relation</label>
              <input name="emergency_contact_relation" value={form.emergency_contact_relation} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Allergies (comma separated)</label>
            <input name="allergies" value={form.allergies} onChange={handleChange} placeholder="e.g. Penicillin, Peanuts" className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
