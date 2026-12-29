"use client";

import { Loader2, AlertCircle, Inbox } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const stateMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.25, ease: EASE_OUT },
};

interface PageStateProps {
  loading: boolean;
  error: string | null;
  empty?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}

export default function PageState({
  loading,
  error,
  empty = false,
  emptyMessage = "No data found.",
  onRetry,
  children,
}: PageStateProps) {
  const showContent = !loading && !error && !empty;
  const minHeightClass = loading || error ? "min-h-[360px]" : "min-h-[280px]";

  return (
    <div className={`relative ${showContent ? "" : minHeightClass}`}>
      <AnimatePresence initial={false}>
        {loading && (
          <motion.div
            key="loading"
            {...stateMotion}
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-4"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full border border-white/70 bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px]">
              <Loader2 size={24} className="animate-spin text-primary" aria-hidden />
            </span>
            <p className="text-sm text-on-neutral">Loading data...</p>
          </motion.div>
        )}

        {!loading && error && (
          <motion.div
            key="error"
            {...stateMotion}
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/70 bg-danger-tint shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px]">
              <AlertCircle size={24} className="text-danger" aria-hidden />
            </div>
            <p className="max-w-md text-center text-sm text-on-neutral">{error}</p>
            {onRetry && (
              <motion.button
                type="button"
                onClick={onRetry}
                whileTap={{ scale: 0.97 }}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-colors hover:bg-primary/90"
              >
                Try Again
              </motion.button>
            )}
          </motion.div>
        )}

        {!loading && !error && empty && (
          <motion.div
            key="empty"
            {...stateMotion}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/70 bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px]">
              <Inbox size={24} className="text-on-neutral" aria-hidden />
            </div>
            <p className="text-sm text-on-neutral">{emptyMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {showContent && children}
    </div>
  );
}
