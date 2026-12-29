"use client";

import { useState } from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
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

/** Shared easing curve (matches the app's --ease-out-expo token). */
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const brandContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } },
};

const brandItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT },
  },
};

const tileContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.06 } },
};

const tileItem: Variants = {
  hidden: { opacity: 0, y: 14, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: EASE_OUT },
  },
};

const formContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.12 } },
};

const formItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE_OUT },
  },
};

/**
 * Glass Studio medical illustration — the same composition as before but
 * recoloured for the light aurora: ink line work, milky glass fills and a
 * single coral accent on the doctor's badge.
 */
function MedicalIllustration() {
  return (
    <svg
      viewBox="0 0 480 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="relative z-10 h-auto w-full"
      aria-hidden="true"
    >
      {/* Hospital building */}
      <g className={styles.floatIcon}>
        <rect
          x="140"
          y="80"
          width="200"
          height="240"
          rx="18"
          fill="rgba(255,255,255,0.5)"
          stroke="rgba(20,58,49,0.18)"
          strokeWidth="1.5"
        />
        <rect x="152" y="92" width="176" height="216" rx="14" fill="rgba(255,255,255,0.35)" />
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <rect
              key={`w-${row}-${col}`}
              x={165 + col * 40}
              y={112 + row * 52}
              width="26"
              height="32"
              rx="5"
              fill="rgba(255,255,255,0.78)"
              stroke="rgba(20,87,74,0.14)"
              strokeWidth="1"
            />
          ))
        )}
        <rect x="212" y="262" width="56" height="58" rx="8" fill="rgba(255,255,255,0.4)" />
        <rect x="222" y="270" width="36" height="50" rx="4" fill="rgba(20,87,74,0.55)" />
        {/* Cross */}
        <rect x="225" y="42" width="30" height="8" rx="4" fill="#3f8f7b" />
        <rect x="236" y="31" width="8" height="30" rx="4" fill="#3f8f7b" />
      </g>

      {/* Doctor figure */}
      <g className={styles.floatIcon2}>
        <circle
          cx="360"
          cy="158"
          r="26"
          fill="rgba(255,255,255,0.5)"
          stroke="rgba(20,58,49,0.18)"
          strokeWidth="1.5"
        />
        <circle cx="360" cy="150" r="11" fill="rgba(20,87,74,0.28)" />
        <path
          d="M340 182 Q360 168 380 182 L380 218 Q360 213 340 218 Z"
          fill="rgba(63,143,123,0.32)"
          stroke="rgba(20,87,74,0.22)"
          strokeWidth="1.2"
        />
        <rect x="351" y="174" width="18" height="6" rx="3" fill="#d97848" />
        <rect x="356" y="178" width="8" height="38" rx="4" fill="rgba(255,255,255,0.75)" />
      </g>

      {/* Clipboard */}
      <g className={styles.floatIcon3}>
        <rect
          x="60"
          y="140"
          width="80"
          height="100"
          rx="12"
          fill="rgba(255,255,255,0.5)"
          stroke="rgba(20,58,49,0.18)"
          strokeWidth="1.5"
        />
        <rect x="55" y="130" width="90" height="14" rx="7" fill="rgba(255,255,255,0.85)" />
        <line x1="75" y1="165" x2="125" y2="165" stroke="rgba(20,58,49,0.35)" strokeWidth="2" strokeLinecap="round" />
        <line x1="75" y1="180" x2="115" y2="180" stroke="rgba(20,58,49,0.35)" strokeWidth="2" strokeLinecap="round" />
        <line x1="75" y1="195" x2="120" y2="195" stroke="rgba(20,58,49,0.35)" strokeWidth="2" strokeLinecap="round" />
        <line x1="75" y1="210" x2="105" y2="210" stroke="rgba(20,58,49,0.35)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="85" cy="238" r="9" fill="rgba(20,87,74,0.85)" />
        <path d="M81 238 L84 241 L89 234" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* ECG line */}
      <path
        d="M40 320 L100 320 L115 280 L130 360 L145 300 L160 320 L440 320"
        stroke="#3f8f7b"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.65"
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
      <div className={`${styles.orb} ${styles.orb1}`} aria-hidden="true" />
      <div className={`${styles.orb} ${styles.orb2}`} aria-hidden="true" />
      <div className={`${styles.orb} ${styles.orb3}`} aria-hidden="true" />

      {/* ─── LEFT PANEL — aurora world behind a glass sheet ─── */}
      <div className={`${styles.leftPanel} hidden lg:flex lg:w-1/2 xl:w-[52%]`}>
        <motion.div
          className="relative z-10 w-full max-w-lg"
          variants={brandContainer}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={brandItem} className="mb-7 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow">
              <HeartPulse className="h-6 w-6" aria-hidden />
            </div>
            <div>
              <h1 className="font-display text-4xl font-bold leading-none tracking-tight text-on-surface">
                MRS
              </h1>
              <p className="mt-1 text-sm font-medium text-[#445a54]">
                Medical Records System
              </p>
            </div>
          </motion.div>

          <motion.h2
            variants={brandItem}
            className="font-display mb-4 text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-on-surface xl:text-[52px]"
          >
            Precision
            <br />
            <span className="text-coral-text">Clinical</span> Management
          </motion.h2>
          <motion.p
            variants={brandItem}
            className="mb-8 max-w-md text-lg leading-relaxed text-[#445a54]"
          >
            Streamline patient records, appointments, and clinical workflows
            with a modern medical platform.
          </motion.p>

          <motion.div
            variants={brandItem}
            className={`${styles.illustrationWrap} relative`}
          >
            <div className="absolute inset-[-18px] rounded-[28px] border border-white/55 bg-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md" />
            <MedicalIllustration />
          </motion.div>

          <motion.div
            variants={tileContainer}
            className="mt-8 grid grid-cols-3 gap-3"
          >
            {[
              { icon: FileText, label: "Digital Records" },
              { icon: Stethoscope, label: "Patient Care" },
              { icon: Activity, label: "Analytics" },
            ].map((feat) => (
              <motion.div
                key={feat.label}
                variants={tileItem}
                className="flex flex-col items-center gap-2 rounded-2xl border border-white/60 bg-white/45 p-3.5 shadow-card backdrop-blur-md"
              >
                <feat.icon className="h-5 w-5 text-primary" aria-hidden />
                <span className="text-xs font-medium text-on-surface">
                  {feat.label}
                </span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* ─── RIGHT PANEL — glass form card ─── */}
      <div className="relative z-10 flex flex-1 items-center justify-center overflow-hidden p-5 sm:p-8 lg:p-12">
        <div aria-hidden="true" className={styles.cardGlow} />
        <div aria-hidden="true" className={styles.cardGlowWarm} />

        <motion.div
          className={`${styles.glassCard} relative z-10 w-full max-w-md p-7 sm:p-10`}
          initial={{ opacity: 0, y: 28, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: EASE_OUT, delay: 0.1 }}
        >
          {/* Mobile brand header */}
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow">
              <HeartPulse className="h-6 w-6" aria-hidden />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-on-surface">
                MRS
              </h1>
              <p className="text-xs font-medium text-[#4a5f59]">
                Medical Records System
              </p>
            </div>
          </div>

          <div className="mb-8 hidden text-center lg:block">
            <h2 className="font-display text-[1.9rem] font-bold leading-tight tracking-[-0.025em] text-on-surface">
              Welcome back
            </h2>
            <p className="mt-1.5 text-sm text-[#4a5f59]">
              Sign in to your healthcare dashboard
            </p>
          </div>

          <motion.form
            onSubmit={handleSubmit}
            className="space-y-5"
            variants={formContainer}
            initial="hidden"
            animate="show"
          >
            <motion.div variants={formItem}>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-on-surface"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${styles.inputField} w-full rounded-full px-5 py-3 text-[15px] text-on-surface placeholder:text-[#5c706a]`}
                placeholder="doctor@hospital.com"
                required
                disabled={isLoading}
              />
            </motion.div>

            <motion.div variants={formItem}>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-on-surface"
                >
                  Password
                </label>
                <button
                  type="button"
                  className="rounded-full px-1 text-xs font-semibold text-primary transition-colors hover:text-coral-text"
                  onClick={() =>
                    alert(
                      "Contact your system administrator to reset your password."
                    )
                  }
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${styles.inputField} w-full rounded-full px-5 py-3 text-[15px] text-on-surface placeholder:text-[#5c706a]`}
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
            </motion.div>

            <AnimatePresence initial={false}>
              {error && (
                <motion.div
                  key="login-error"
                  role="alert"
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                >
                  <div
                    className={`${styles.shake} flex items-center gap-2.5 rounded-2xl border border-danger/20 bg-danger-tint px-4 py-3 text-sm font-medium text-danger-text`}
                  >
                    <Shield className="h-4 w-4 flex-shrink-0" aria-hidden />
                    <span>{error}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              whileHover={isLoading ? undefined : { y: -2 }}
              whileTap={isLoading ? undefined : { scale: 0.985 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className={`${styles.submitBtn} flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60`}
            >
              {isLoading ? (
                <>
                  <div className={styles.spinner} />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden />
                  <span>Sign In</span>
                </>
              )}
            </motion.button>
          </motion.form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-on-surface/10" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4a5f59]">
              Secure Connection
            </span>
            <div className="h-px flex-1 bg-on-surface/10" />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <div
              className={`${styles.trustBadge} flex items-center gap-1.5 rounded-full border border-white/70 bg-white/50 px-3 py-1.5 text-xs font-medium text-success-text backdrop-blur-md`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              <span>End-to-end encrypted</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full border border-white/70 bg-white/50 px-3 py-1.5 text-xs font-medium text-primary backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
              <span>Active</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
