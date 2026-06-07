"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, X, User, Stethoscope, Calendar, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { Patient, DoctorProfile, Appointment } from "@/types";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResults {
  patients: Patient[];
  doctors: DoctorProfile[];
  appointments: Appointment[];
}

export default function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>({ patients: [], doctors: [], appointments: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setResults({ patients: [], doctors: [], appointments: [] });
      setError("");
      // Small delay to let the modal render before focusing
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults({ patients: [], doctors: [], appointments: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const [patRes, docRes, apptRes] = await Promise.allSettled([
          api.get(`/patients?search=${encodeURIComponent(query)}&limit=5`),
          api.get(`/doctors?search=${encodeURIComponent(query)}&limit=5`),
          api.get(`/appointments?search=${encodeURIComponent(query)}&limit=5`),
        ]);

        setResults({
          patients: patRes.status === "fulfilled" ? (patRes.value.data.data || []) : [],
          doctors: docRes.status === "fulfilled" ? (docRes.value.data.data || []) : [],
          appointments: apptRes.status === "fulfilled" ? (apptRes.value.data.data || []) : [],
        });
      } catch {
        setError("Search failed. Please try again.");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleResultClick = useCallback(
    (path: string) => {
      router.push(path);
      onClose();
    },
    [router, onClose]
  );

  const hasResults =
    results.patients.length > 0 ||
    results.doctors.length > 0 ||
    results.appointments.length > 0;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh] bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[70vh] flex flex-col overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E2E8F0]">
          {loading ? (
            <Loader2 size={20} className="text-[#6B7B8D] animate-spin flex-shrink-0" />
          ) : (
            <Search size={20} className="text-[#6B7B8D] flex-shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patients, doctors, appointments..."
            className="flex-1 bg-transparent text-sm text-[#0F172A] placeholder:text-[#6B7B8D] outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F1F5F9] text-[#6B7B8D] flex-shrink-0"
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </div>

        {/* Results */}
        <div className="overflow-y-auto flex-1">
          {error && (
            <p className="text-sm text-[#DC3545] px-4 py-3">{error}</p>
          )}

          {!query.trim() && (
            <div className="px-4 py-8 text-center text-sm text-[#6B7B8D]">
              <Search size={32} className="mx-auto mb-3 opacity-30" />
              <p>Start typing to search across patients, doctors, and appointments</p>
            </div>
          )}

          {query.trim() && !loading && !hasResults && !error && (
            <div className="px-4 py-8 text-center text-sm text-[#6B7B8D]">
              <p>No results found for &quot;{query}&quot;</p>
            </div>
          )}

          {hasResults && (
            <div className="py-2">
              {/* Patients */}
              {results.patients.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#6B7B8D]">
                    <User size={14} />
                    <span>Patients</span>
                  </div>
                  {results.patients.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleResultClick(`/dashboard/doctor/patients`)}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#F1F5F9] flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">{p.name}</p>
                        <p className="text-xs text-[#6B7B8D]">{p.email}</p>
                      </div>
                      <span className="text-xs text-accent font-medium">View</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Doctors */}
              {results.doctors.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#6B7B8D] border-t border-[#E2E8F0]">
                    <Stethoscope size={14} />
                    <span>Doctors</span>
                  </div>
                  {results.doctors.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => handleResultClick(`/dashboard/doctor/doctors`)}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#F1F5F9] flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">{d.name || "Unnamed Doctor"}</p>
                        <p className="text-xs text-[#6B7B8D]">{d.specialization || "General"}</p>
                      </div>
                      <span className="text-xs text-accent font-medium">View</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Appointments */}
              {results.appointments.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#6B7B8D] border-t border-[#E2E8F0]">
                    <Calendar size={14} />
                    <span>Appointments</span>
                  </div>
                  {results.appointments.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => handleResultClick(`/dashboard/doctor/appointments`)}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#F1F5F9] flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">
                          {a.reason || "Appointment"}
                        </p>
                        <p className="text-xs text-[#6B7B8D]">
                          {new Date(a.date).toLocaleDateString()} — {a.time_slot?.start} —{" "}
                          <span className="capitalize">{a.status}</span>
                        </p>
                      </div>
                      <span className="text-xs text-accent font-medium">View</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-[#E2E8F0] text-[10px] text-[#6B7B8D] flex items-center justify-center gap-4">
          <span>Press <kbd className="px-1 py-0.5 bg-[#F1F5F9] rounded text-[#475569] font-mono">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
