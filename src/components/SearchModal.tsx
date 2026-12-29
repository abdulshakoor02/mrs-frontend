"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { Search, X, User, Stethoscope, Calendar, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { Patient, DoctorProfile, Appointment } from "@/types";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: EASE_OUT } },
};

const panelVariants: Variants = {
  hidden: { opacity: 0, y: -12, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 360, damping: 32, mass: 0.9 },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.98,
    transition: { duration: 0.16, ease: EASE_OUT },
  },
};

const stateVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE_OUT } },
  exit: { opacity: 0, y: -4, transition: { duration: 0.14, ease: EASE_OUT } },
};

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
    if (!isOpen) return;
    setQuery("");
    setResults({ patients: [], doctors: [], appointments: [] });
    setError("");
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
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

  const itemMotion = (index: number) => ({
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.2, delay: Math.min(index * 0.03, 0.18), ease: EASE_OUT },
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="search-backdrop"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          role="presentation"
          className="fixed inset-0 z-[9999] flex items-start justify-center bg-on-surface/40 p-4 pt-[15vh]"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            variants={panelVariants}
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            className="glass-panel flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border/70 bg-surface/60 px-4 py-3">
              {loading ? (
                <Loader2 size={18} className="flex-shrink-0 animate-spin text-on-neutral" />
              ) : (
                <Search size={18} className="flex-shrink-0 text-on-neutral" />
              )}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search patients, doctors, appointments..."
                aria-label="Search patients, doctors, and appointments"
                className="flex-1 bg-transparent text-sm text-on-surface outline-none placeholder:text-on-neutral"
              />
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="flex-shrink-0 rounded-lg p-1.5 text-on-neutral transition-colors hover:bg-neutral"
                aria-label="Close search"
              >
                <X size={16} />
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto bg-surface/75">
              <AnimatePresence initial={false}>
                {error && (
                  <motion.p
                    key="error"
                    variants={stateVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="px-4 py-3 text-sm text-danger"
                  >
                    {error}
                  </motion.p>
                )}

                {!query.trim() && (
                  <motion.div
                    key="prompt"
                    variants={stateVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="px-4 py-8 text-center text-sm text-on-neutral"
                  >
                    <Search size={28} className="mx-auto mb-3 opacity-20" />
                    <p>Start typing to search across patients, doctors, and appointments</p>
                  </motion.div>
                )}

                {query.trim() && !loading && !hasResults && !error && (
                  <motion.div
                    key="no-results"
                    variants={stateVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="px-4 py-8 text-center text-sm text-on-neutral"
                  >
                    <p>No results found for &quot;{query}&quot;</p>
                  </motion.div>
                )}

                {hasResults && (
                  <motion.div
                    key="results"
                    variants={stateVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="py-1"
                  >
                    {results.patients.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-neutral">
                          <User size={12} />
                          <span>Patients</span>
                        </div>
                        {results.patients.map((p, index) => (
                          <motion.button
                            key={p.id}
                            type="button"
                            {...itemMotion(index)}
                            onClick={() => handleResultClick(`/dashboard/doctor/patients`)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-neutral"
                          >
                            <div>
                              <p className="text-sm font-medium text-on-surface">{p.name}</p>
                              <p className="text-xs text-on-neutral">{p.email}</p>
                            </div>
                            <span className="text-xs font-medium text-primary">View</span>
                          </motion.button>
                        ))}
                      </div>
                    )}

                    {results.doctors.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 border-t border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-neutral">
                          <Stethoscope size={12} />
                          <span>Doctors</span>
                        </div>
                        {results.doctors.map((d, index) => (
                          <motion.button
                            key={d.id}
                            type="button"
                            {...itemMotion(index)}
                            onClick={() => handleResultClick(`/dashboard/doctor/doctors`)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-neutral"
                          >
                            <div>
                              <p className="text-sm font-medium text-on-surface">{d.name || "Unnamed Doctor"}</p>
                              <p className="text-xs text-on-neutral">{d.specialization || "General"}</p>
                            </div>
                            <span className="text-xs font-medium text-primary">View</span>
                          </motion.button>
                        ))}
                      </div>
                    )}

                    {results.appointments.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 border-t border-border px-4 py-2 text-xs font-semibold uppercase tracking-wider text-on-neutral">
                          <Calendar size={12} />
                          <span>Appointments</span>
                        </div>
                        {results.appointments.map((a, index) => (
                          <motion.button
                            key={a.id}
                            type="button"
                            {...itemMotion(index)}
                            onClick={() => handleResultClick(`/dashboard/doctor/appointments`)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-neutral"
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
                            <span className="text-xs font-medium text-primary">View</span>
                          </motion.button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-4 border-t border-border/70 bg-surface/60 px-4 py-2 text-[10px] text-on-neutral">
              <span>
                Press{" "}
                <kbd className="rounded bg-neutral px-1 py-0.5 font-mono text-[10px] text-on-surface">Esc</kbd> to
                close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
