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

/* ─── Floating medical particles for background ─── */
const particles = [
  { icon: "+", x: 8, y: 15, size: 24, delay: 0, duration: 8 },
  { icon: "●", x: 18, y: 65, size: 10, delay: 2, duration: 10 },
  { icon: "+", x: 85, y: 20, size: 18, delay: 1, duration: 9 },
  { icon: "●", x: 75, y: 80, size: 14, delay: 3, duration: 11 },
  { icon: "+", x: 45, y: 10, size: 16, delay: 1.5, duration: 7 },
  { icon: "●", x: 92, y: 55, size: 8, delay: 0.5, duration: 12 },
  { icon: "+", x: 30, y: 85, size: 20, delay: 2.5, duration: 9 },
  { icon: "●", x: 60, y: 45, size: 12, delay: 4, duration: 10 },
];

/* ─── Animated medical illustration SVG ─── */
function MedicalIllustration() {
  return (
    <svg
      viewBox="0 0 480 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto relative z-10"
      style={{ filter: "drop-shadow(0 0 20px rgba(0, 200, 255, 0.15))" }}
    >
      {/* Hospital building — bright white/cyan with glow */}
      <g className={styles.floatIcon} style={{ filter: "drop-shadow(0 0 8px rgba(0, 200, 255, 0.3))" }}>
        <rect x="140" y="80" width="200" height="240" rx="16" fill="rgba(0, 30, 60, 0.6)" stroke="#00E5FF" strokeWidth="2" strokeOpacity="0.7" />
        <rect x="155" y="95" width="170" height="210" rx="10" fill="rgba(0, 20, 40, 0.5)" />
        {/* Windows — bright cyan */}
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <rect
              key={`w-${row}-${col}`}
              x={168 + col * 38}
              y={115 + row * 50}
              width="24"
              height="30"
              rx="4"
              fill="rgba(0, 229, 255, 0.5)"
              stroke="rgba(0, 229, 255, 0.3)"
              strokeWidth="1"
            />
          ))
        )}
        {/* Door */}
        <rect x="210" y="260" width="60" height="60" rx="8" fill="rgba(0, 30, 60, 0.5)" />
        <rect x="220" y="270" width="40" height="50" rx="4" fill="rgba(0, 255, 136, 0.5)" />
        {/* Hospital cross — bright green */}
        <rect x="225" y="45" width="30" height="8" rx="2" fill="#00FF88" style={{ filter: "drop-shadow(0 0 6px rgba(0, 255, 136, 0.6))" }} />
        <rect x="236" y="34" width="8" height="30" rx="2" fill="#00FF88" style={{ filter: "drop-shadow(0 0 6px rgba(0, 255, 136, 0.6))" }} />
      </g>

      {/* Doctor figure — bright cyan/white */}
      <g className={styles.floatIcon2} style={{ filter: "drop-shadow(0 0 8px rgba(0, 200, 255, 0.25))" }}>
        <circle cx="360" cy="160" r="28" fill="rgba(0, 40, 80, 0.5)" stroke="#00E5FF" strokeWidth="2" strokeOpacity="0.7" />
        <circle cx="360" cy="152" r="12" fill="rgba(0, 229, 255, 0.6)" />
        <path d="M340 185 Q360 170 380 185 L380 220 Q360 215 340 220 Z" fill="rgba(0, 86, 179, 0.5)" stroke="rgba(0, 229, 255, 0.5)" strokeWidth="1.5" />
        <rect x="350" y="175" width="20" height="6" rx="2" fill="#FF4757" style={{ filter: "drop-shadow(0 0 4px rgba(255, 71, 87, 0.5))" }} />
        <rect x="355" y="180" width="10" height="40" rx="3" fill="rgba(255, 255, 255, 0.25)" />
      </g>

      {/* Medical record / clipboard — bright white/cyan */}
      <g className={styles.floatIcon3} style={{ filter: "drop-shadow(0 0 8px rgba(0, 200, 255, 0.25))" }}>
        <rect x="60" y="140" width="80" height="100" rx="8" fill="rgba(0, 40, 80, 0.5)" stroke="#00E5FF" strokeWidth="2" strokeOpacity="0.6" />
        <rect x="55" y="130" width="90" height="14" rx="4" fill="#0056B3" stroke="rgba(0, 229, 255, 0.3)" strokeWidth="1" />
        <line x1="75" y1="165" x2="125" y2="165" stroke="rgba(255, 255, 255, 0.7)" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="75" y1="180" x2="115" y2="180" stroke="rgba(255, 255, 255, 0.7)" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="75" y1="195" x2="120" y2="195" stroke="rgba(255, 255, 255, 0.7)" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="75" y1="210" x2="105" y2="210" stroke="rgba(255, 255, 255, 0.7)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="85" cy="240" r="10" fill="#00FF88" style={{ filter: "drop-shadow(0 0 6px rgba(0, 255, 136, 0.6))" }} />
        <path d="M80 240 L84 244 L91 236" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* Heartbeat / ECG line — bright neon green */}
      <g style={{ filter: "drop-shadow(0 0 10px rgba(0, 255, 136, 0.5))" }}>
        <path
          d="M40 320 L100 320 L115 280 L130 360 L145 300 L160 320 L440 320"
          stroke="#00FF88"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          className={styles.heartbeatLine}
        />
        {/* Glow under line */}
        <path
          d="M40 326 L100 326 L115 286 L130 366 L145 306 L160 326 L440 326"
          stroke="#00FF88"
          strokeOpacity="0.3"
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          filter="blur(8px)"
        />
      </g>

      {/* Floating pills — bright cyan */}
      <g className={styles.floatIcon} style={{ animationDelay: "1.5s", filter: "drop-shadow(0 0 6px rgba(0, 200, 255, 0.4))" }}>
        <rect x="390" y="260" width="28" height="14" rx="7" fill="rgba(0, 229, 255, 0.5)" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1" />
        <line x1="404" y1="260" x2="404" y2="274" stroke="rgba(255, 255, 255, 0.6)" strokeWidth="1.5" />
      </g>
      <g className={styles.floatIcon2} style={{ animationDelay: "0.8s", filter: "drop-shadow(0 0 6px rgba(0, 150, 255, 0.4))" }}>
        <rect x="50" y="80" width="20" height="20" rx="10" fill="rgba(0, 150, 255, 0.5)" stroke="rgba(255, 255, 255, 0.4)" strokeWidth="1" />
        <line x1="60" y1="80" x2="60" y2="100" stroke="rgba(255, 255, 255, 0.5)" strokeWidth="1.5" />
      </g>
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
      {/* Animated gradient orbs */}
      <div className={`${styles.orb} ${styles.orb1}`} />
      <div className={`${styles.orb} ${styles.orb2}`} />
      <div className={`${styles.orb} ${styles.orb3}`} />

      {/* Floating medical particles */}
      {particles.map((p, i) => (
        <span
          key={i}
          className={styles.particle}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            fontSize: p.size,
            animation: `${styles.float} ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        >
          {p.icon}
        </span>
      ))}

      {/* ─── LEFT PANEL ─── */}
      <div className={`${styles.leftPanel} hidden lg:flex lg:w-1/2 xl:w-[55%]`}>
        <div className="max-w-lg">
          {/* Brand */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
              <HeartPulse className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <h1 className={`text-3xl font-bold tracking-tight ${styles.brandTitle}`}>
                MRS
              </h1>
              <p className={`text-white/60 text-sm ${styles.brandTagline}`}>
                Medical Records System
              </p>
            </div>
          </div>

          {/* Headline */}
          <h2 className={`text-4xl xl:text-5xl font-bold leading-tight mb-4 ${styles.brandTitle}`}>
            Secure, Modern
            <br />
            <span className="text-emerald-400">Healthcare</span> Management
          </h2>
          <p className={`text-lg text-white/60 mb-8 max-w-md ${styles.brandTagline}`}>
            Streamline patient records, appointments, and clinical workflows 
            with our next-generation medical platform.
          </p>

          {/* Illustration with strong dark backing */}
          <div className={`${styles.illustrationWrap} relative`}>
            {/* Dark backing card */}
            <div className="absolute inset-[-24px] rounded-[28px] bg-[#000d1a]/80 backdrop-blur-xl border border-cyan-400/20 shadow-[0_0_60px_rgba(0,147,178,0.15)]" />
            <MedicalIllustration />
          </div>

          {/* Feature list */}
          <div className="grid grid-cols-3 gap-4 mt-8">
            {[
              { icon: FileText, label: "Digital Records" },
              { icon: Stethoscope, label: "Patient Care" },
              { icon: Activity, label: "Real-time Analytics" },
            ].map((feat, i) => (
              <div
                key={i}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 ${styles.featureItem}`}
              >
                <feat.icon className="w-5 h-5 text-emerald-400" />
                <span className="text-xs text-white/70 font-medium">{feat.label}</span>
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
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <HeartPulse className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary">MRS</h1>
              <p className="text-xs text-on-neutral">Medical Records System</p>
            </div>
          </div>

          {/* Desktop header */}
          <div className="hidden lg:block text-center mb-8">
            <h2 className="text-2xl font-bold text-on-surface">Welcome back</h2>
            <p className="text-on-neutral mt-1 text-sm">
              Sign in to your healthcare dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className={styles.inputGroup}>
              <label className="block text-sm font-semibold text-on-surface mb-1.5">
                Email address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${styles.inputField} w-full px-4 py-3 rounded-xl bg-white text-on-surface placeholder:text-gray-400 outline-none`}
                  placeholder="doctor@hospital.com"
                  required
                  disabled={isLoading}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <div className="w-2 h-2 rounded-full bg-emerald-400/0 transition-colors" />
                </div>
              </div>
            </div>

            {/* Password */}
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
                className={`${styles.inputField} w-full px-4 py-3 rounded-xl bg-white text-on-surface placeholder:text-gray-400 outline-none`}
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </div>

            {/* Error */}
            {error && (
              <div className={`flex items-center gap-2 text-danger text-sm bg-danger-tint px-3 py-2.5 rounded-lg ${styles.shake}`}>
                <Shield className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className={`${styles.submitBtn} w-full bg-accent hover:bg-primary text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed`}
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

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-on-neutral font-medium uppercase tracking-wider">
              Secure Connection
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-4">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-success-tint text-success-text text-xs font-medium ${styles.trustBadge}`}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>End-to-end encrypted</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-tint text-primary text-xs font-medium">
              <div className={`w-1.5 h-1.5 rounded-full bg-success ${styles.secureDot}`} />
              <span>Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
