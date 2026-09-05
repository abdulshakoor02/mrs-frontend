"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  Shield,
  Lock,
  Activity,
  HeartPulse,
  Stethoscope,
  FileText,
  CheckCircle2,
} from "lucide-react";
import styles from "./login.module.css";

function MedicalIllustration() {
  return (
    <svg
      viewBox="0 0 480 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto relative z-10"
    >
      {/* Hospital building */}
      <g className={styles.floatIcon}>
        <rect x="140" y="80" width="200" height="240" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <rect x="152" y="92" width="176" height="216" rx="8" fill="rgba(255,255,255,0.03)" />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <rect
              key={`w-${row}-${col}`}
              x={165 + col * 40}
              y={112 + row * 52}
              width="26"
              height="32"
              rx="3"
              fill="rgba(255,255,255,0.12)"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          ))
        )}
        <rect x="212" y="262" width="56" height="58" rx="6" fill="rgba(255,255,255,0.04)" />
        <rect x="222" y="270" width="36" height="50" rx="3" fill="rgba(15, 139, 109, 0.5)" />
        {/* Cross */}
        <rect x="225" y="42" width="30" height="8" rx="2" fill="#A3D9C8" />
        <rect x="236" y="31" width="8" height="30" rx="2" fill="#A3D9C8" />
      </g>

      {/* Doctor figure */}
      <g className={styles.floatIcon2}>
        <circle cx="360" cy="158" r="26" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <circle cx="360" cy="150" r="11" fill="rgba(255,255,255,0.18)" />
        <path d="M340 182 Q360 168 380 182 L380 218 Q360 213 340 218 Z" fill="rgba(13, 107, 93, 0.4)" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        <rect x="351" y="174" width="18" height="6" rx="2" fill="#C44A4A" />
        <rect x="356" y="178" width="8" height="38" rx="3" fill="rgba(255,255,255,0.12)" />
      </g>

      {/* Clipboard */}
      <g className={styles.floatIcon3}>
        <rect x="60" y="140" width="80" height="100" rx="8" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
        <rect x="55" y="130" width="90" height="14" rx="4" fill="rgba(255,255,255,0.15)" />
        <line x1="75" y1="165" x2="125" y2="165" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
        <line x1="75" y1="180" x2="115" y2="180" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
        <line x1="75" y1="195" x2="120" y2="195" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
        <line x1="75" y1="210" x2="105" y2="210" stroke="rgba(255,255,255,0.5)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="85" cy="238" r="9" fill="rgba(15, 139, 109, 0.7)" />
        <path d="M81 238 L84 241 L89 234" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* ECG line */}
      <path
        d="M40 320 L100 320 L115 280 L130 360 L145 300 L160 320 L440 320"
        stroke="#A3D9C8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.7"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await login(email, password);
    } catch {
      setError("Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.bgContainer}>
      <div className={`${styles.orb} ${styles.orb1}`} />
      <div className={`${styles.orb} ${styles.orb2}`} />
      <div className={`${styles.orb} ${styles.orb3}`} />

      {/* ─── LEFT PANEL ─── */}
      <div className={`${styles.leftPanel} hidden lg:flex lg:w-1/2 xl:w-[52%]`}>
        <div className="max-w-lg">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-lg bg-white/10 flex items-center justify-center border border-white/15">
              <HeartPulse className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <h1 className={`text-3xl font-semibold tracking-tight text-white ${styles.brandTitle}`}>
                MRS
              </h1>
              <p className="text-white/50 text-sm">
                Medical Records System
              </p>
            </div>
          </div>

          <h2 className={`text-4xl xl:text-5xl font-semibold leading-tight mb-4 text-white ${styles.brandTitle}`}>
            Precision
            <br />
            <span className="text-emerald-300">Clinical</span> Management
          </h2>
          <p className="text-lg text-white/55 mb-8 max-w-md">
            Streamline patient records, appointments, and clinical workflows 
            with a modern medical platform.
          </p>

          <div className={`${styles.illustrationWrap} relative`}>
            <div className="absolute inset-[-20px] rounded-2xl bg-white/[0.03] border border-white/10" />
            <MedicalIllustration />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-8">
            {[
              { icon: FileText, label: "Digital Records" },
              { icon: Stethoscope, label: "Patient Care" },
              { icon: Activity, label: "Analytics" },
            ].map((feat, i) => (
              <div
                key={i}
                className={`flex flex-col items-center gap-2 p-3 rounded-lg bg-white/5 border border-white/8 ${styles.featureItem}`}
              >
                <feat.icon className="w-5 h-5 text-emerald-300" />
                <span className="text-xs text-white/60 font-medium">{feat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── RIGHT PANEL ─── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12 relative z-10">
        <div className={`${styles.glassCard} w-full max-w-md p-8 sm:p-10 ${styles.formContainer}`}>
          {/* Mobile brand header */}
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <HeartPulse className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-on-surface">MRS</h1>
              <p className="text-xs text-on-neutral">Medical Records System</p>
            </div>
          </div>

          <div className="hidden lg:block text-center mb-8">
            <h2 className="text-2xl font-semibold text-on-surface">Welcome back</h2>
            <p className="text-on-neutral mt-1 text-sm">
              Sign in to your healthcare dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className={styles.inputGroup}>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${styles.inputField} w-full px-4 py-3 rounded-lg bg-white text-on-surface placeholder:text-gray-400 outline-none`}
                placeholder="doctor@hospital.com"
                required
                disabled={isLoading}
              />
            </div>

            <div className={styles.inputGroup}>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-on-surface">
                  Password
                </label>
                <button
                  type="button"
                  className="text-xs text-accent hover:text-primary font-medium transition-colors"
                  onClick={() => alert("Contact your system administrator to reset your password.")}
                >
                  Forgot password?
                </button>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${styles.inputField} w-full px-4 py-3 rounded-lg bg-white text-on-surface placeholder:text-gray-400 outline-none`}
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className={`flex items-center gap-2 text-danger text-sm bg-danger-tint px-3 py-2.5 rounded-md ${styles.shake}`}>
                <Shield className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`${styles.submitBtn} w-full bg-primary hover:bg-[#0A5A4E] text-white font-semibold py-3.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {isLoading ? (
                <>
                  <div className={styles.spinner} />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-on-neutral font-medium uppercase tracking-wider">
              Secure Connection
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="flex items-center justify-center gap-4">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success-tint text-success-text text-xs font-medium ${styles.trustBadge}`}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>End-to-end encrypted</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-tint text-primary text-xs font-medium">
              <div className="w-1.5 h-1.5 rounded-full bg-success" />
              <span>Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
