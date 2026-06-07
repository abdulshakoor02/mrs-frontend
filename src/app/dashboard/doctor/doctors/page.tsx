"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import DataTable from "@/components/DataTable";
import Modal from "@/components/Modal";
import { DoctorProfile } from "@/types";
import { useAuth } from "@/hooks/useAuth";
import { Plus } from "lucide-react";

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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#003366]">Doctors</h1>
        <div className="flex items-center gap-3">
          {canAdd && (
            <button
              onClick={() => setIsOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#0056B3] text-white hover:bg-[#003366] text-sm font-medium"
            >
              <Plus size={16} />
              Add Doctor
            </button>
          )}
        </div>
      </div>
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
      <Modal
        isOpen={isOpen}
        onClose={() => { setIsOpen(false); setError(""); }}
        title="Add Doctor"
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
          <div>
            <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Phone</label>
            <input name="phone" value={form.phone} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Specialization</label>
              <input name="specialization" value={form.specialization} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Qualification</label>
              <input name="qualification" value={form.qualification} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">License Number</label>
              <input name="license_number" value={form.license_number} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#6B7B8D] mb-1">Consultation Fee</label>
              <input name="consultation_fee" type="number" value={form.consultation_fee} onChange={handleChange} className="w-full px-3 py-2 rounded-[6px] border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#007BFF]" />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
