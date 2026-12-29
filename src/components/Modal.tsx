"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { useEffect, useRef } from "react";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } },
  exit: { opacity: 0, transition: { duration: 0.16, ease: EASE_OUT } },
};

const panelVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 340, damping: 30, mass: 0.9 },
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.98,
    transition: { duration: 0.16, ease: EASE_OUT },
  },
};

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onSubmit?: () => void;
  submitLabel?: string;
  submitDisabled?: boolean;
  maxWidth?: string;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  onSubmit,
  submitLabel = "Save",
  submitDisabled = false,
  maxWidth = "max-w-lg",
}: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-backdrop"
          ref={overlayRef}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(12,34,29,0.38)] p-4 backdrop-blur-[6px]"
          onClick={(e) => {
            if (e.target === overlayRef.current) onClose();
          }}
        >
          <motion.div
            variants={panelVariants}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`relative flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[28px] border border-white/60 bg-white/62 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_44px_90px_-30px_rgba(8,34,28,0.45),0_12px_28px_-14px_rgba(8,34,28,0.25)] backdrop-blur-[22px] backdrop-saturate-[1.55]`}
          >
            {/* specular sheen */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(255,255,255,0.55),transparent_38%)] opacity-70"
            />
            <div className="relative z-10 flex items-center justify-between gap-4 border-b border-white/60 px-5 py-4">
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-on-surface">{title}</h2>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="grid h-8 w-8 place-items-center rounded-full border border-white/60 bg-white/45 text-on-neutral transition-colors hover:bg-white/80 hover:text-on-surface"
                aria-label="Close modal"
              >
                <X size={16} />
              </motion.button>
            </div>
            <div className="relative z-10 flex-1 overflow-y-auto bg-white/20 px-5 py-4">{children}</div>
            {onSubmit && (
              <div className="relative z-10 flex justify-end gap-3 border-t border-white/60 bg-white/15 px-5 py-4">
                <motion.button
                  type="button"
                  onClick={onClose}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-full border border-on-surface/10 bg-white/50 px-5 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-white/80"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="button"
                  onClick={onSubmit}
                  disabled={submitDisabled}
                  whileTap={submitDisabled ? undefined : { scale: 0.97 }}
                  className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)] transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitLabel}
                </motion.button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
