"use client";

import { useAuth } from "@/hooks/useAuth";
import { Bell, Search } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import SearchModal from "@/components/SearchModal";

const ICON_PRESS = { type: "spring", stiffness: 500, damping: 30 } as const;

export default function Topbar({ children }: { children?: React.ReactNode }) {
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);

  // ⌘K / Ctrl+K opens the record search, matching the hint on the search pill.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!user) return null;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <>
      {/* Floating glass topbar capsule: 12px top, 16px sides, 24px radius. */}
      <header className="sticky top-3 z-30 mx-4 mt-3 flex min-h-[60px] items-center gap-3 rounded-[24px] border border-white/55 bg-white/60 px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[26px] backdrop-saturate-[1.65] sm:gap-4 sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {children}
          <div className="hidden min-w-0 md:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-on-neutral">
              {getGreeting()}
            </p>
            <p className="truncate text-[12.5px] font-medium text-on-surface">
              Welcome back, <span className="text-primary">{user.name}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search patients, appointments, invoices"
            className="ml-auto flex h-10 min-w-0 flex-none items-center justify-center gap-2.5 rounded-full border border-border bg-white/60 px-0 text-left text-[12.5px] text-on-neutral shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition-colors hover:border-white/80 hover:bg-white/80 hover:text-on-surface sm:flex-1 sm:justify-start sm:px-3.5 sm:max-w-[380px]"
          >
            <Search size={15} className="flex-shrink-0" aria-hidden />
            <span className="hidden min-w-0 flex-1 truncate sm:inline">
              Search patients, appointments…
            </span>
            <kbd className="hidden flex-shrink-0 rounded-md border border-border bg-white/70 px-1.5 py-0.5 text-[10px] font-medium text-on-neutral sm:inline">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex flex-shrink-0 items-center gap-1 sm:gap-1.5">
          <motion.button
            type="button"
            aria-label="Notifications"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={ICON_PRESS}
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-on-neutral transition-colors hover:bg-white/70 hover:text-on-surface"
          >
            <Bell size={16} aria-hidden />
            <span
              aria-hidden
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-white/80"
            />
          </motion.button>

          <div className="ml-1 flex items-center gap-2.5 border-l border-border pl-3">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="hidden lg:block">
              <p className="text-[13px] font-medium leading-tight text-on-surface">{user.name}</p>
              <p className="text-[11px] capitalize leading-tight text-on-neutral">
                {user.role.replace("_", " ")}
              </p>
            </div>
          </div>
        </div>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
