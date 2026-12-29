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
            <Loader2 size={28} className="animate-spin text-primary" />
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
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-danger-tint shadow-card">
              <AlertCircle size={24} className="text-danger" />
            </div>
            <p className="max-w-md text-center text-sm text-on-neutral">{error}</p>
            {onRetry && (
              <motion.button
                type="button"
                onClick={onRetry}
                whileTap={{ scale: 0.97 }}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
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
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral shadow-card">
              <Inbox size={24} className="text-on-neutral" />
            </div>
            <p className="text-sm text-on-neutral">{emptyMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {showContent && children}
    </div>
  );
}
