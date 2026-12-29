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
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4"
          onClick={(e) => {
            if (e.target === overlayRef.current) onClose();
          }}
        >
          <motion.div
            variants={panelVariants}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`glass-panel flex w-full ${maxWidth} max-h-[90vh] flex-col overflow-hidden rounded-2xl`}
          >
            <div className="flex items-center justify-between gap-4 border-b border-border/70 bg-surface/60 px-5 py-3.5">
              <h2 className="text-base font-semibold tracking-tight text-on-surface">{title}</h2>
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="rounded-lg p-1.5 text-on-neutral transition-colors hover:bg-neutral hover:text-on-surface"
                aria-label="Close modal"
              >
                <X size={18} />
              </motion.button>
            </div>
            <div className="flex-1 overflow-y-auto bg-surface/75 px-5 py-4">{children}</div>
            {onSubmit && (
              <div className="flex justify-end gap-3 border-t border-border/70 bg-surface/60 px-5 py-3.5">
                <motion.button
                  type="button"
                  onClick={onClose}
                  whileTap={{ scale: 0.97 }}
                  className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-on-neutral transition-colors hover:bg-neutral"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="button"
                  onClick={onSubmit}
                  disabled={submitDisabled}
                  whileTap={submitDisabled ? undefined : { scale: 0.97 }}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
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
