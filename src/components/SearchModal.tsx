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

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setResults({ patients: [], doctors: [], appointments: [] });
      setError("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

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
      className="fixed inset-0 z-[9999] flex items-start justify-center pt-[15vh] bg-black/40 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-surface rounded-lg border border-border shadow-lg w-full max-w-xl max-h-[70vh] flex flex-col overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          {loading ? (
            <Loader2 size={18} className="text-on-neutral animate-spin flex-shrink-0" />
          ) : (
            <Search size={18} className="text-on-neutral flex-shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patients, doctors, appointments..."
            className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-on-neutral outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-neutral text-on-neutral flex-shrink-0 transition-colors"
            aria-label="Close search"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {error && (
            <p className="text-sm text-danger px-4 py-3">{error}</p>
          )}

          {!query.trim() && (
            <div className="px-4 py-8 text-center text-sm text-on-neutral">
              <Search size={28} className="mx-auto mb-3 opacity-20" />
              <p>Start typing to search across patients, doctors, and appointments</p>
            </div>
          )}

          {query.trim() && !loading && !hasResults && !error && (
            <div className="px-4 py-8 text-center text-sm text-on-neutral">
              <p>No results found for &quot;{query}&quot;</p>
            </div>
          )}

          {hasResults && (
            <div className="py-1">
              {results.patients.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-neutral">
                    <User size={12} />
                    <span>Patients</span>
                  </div>
                  {results.patients.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleResultClick(`/dashboard/doctor/patients`)}
                      className="w-full text-left px-4 py-2.5 hover:bg-neutral flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-on-surface">{p.name}</p>
                        <p className="text-xs text-on-neutral">{p.email}</p>
                      </div>
                      <span className="text-xs text-primary font-medium">View</span>
                    </button>
                  ))}
                </div>
              )}

              {results.doctors.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-neutral border-t border-border">
                    <Stethoscope size={12} />
                    <span>Doctors</span>
                  </div>
                  {results.doctors.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => handleResultClick(`/dashboard/doctor/doctors`)}
                      className="w-full text-left px-4 py-2.5 hover:bg-neutral flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-on-surface">{d.name || "Unnamed Doctor"}</p>
                        <p className="text-xs text-on-neutral">{d.specialization || "General"}</p>
                      </div>
                      <span className="text-xs text-primary font-medium">View</span>
                    </button>
                  ))}
                </div>
              )}

              {results.appointments.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-neutral border-t border-border">
                    <Calendar size={12} />
                    <span>Appointments</span>
                  </div>
                  {results.appointments.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => handleResultClick(`/dashboard/doctor/appointments`)}
                      className="w-full text-left px-4 py-2.5 hover:bg-neutral flex items-center justify-between transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-on-surface">
                          {a.reason || "Appointment"}
                        </p>
                        <p className="text-xs text-on-neutral">
                          {new Date(a.date).toLocaleDateString()} — {a.time_slot?.start} —{" "}
                          <span className="capitalize">{a.status}</span>
                        </p>
                      </div>
                      <span className="text-xs text-primary font-medium">View</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-4 py-2 border-t border-border text-[10px] text-on-neutral flex items-center justify-center gap-4">
          <span>Press <kbd className="px-1 py-0.5 bg-neutral rounded text-on-surface font-mono text-[10px]">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
