"use client";

import { useAuth } from "@/hooks/useAuth";
import { Bell, Search, Settings } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import SearchModal from "@/components/SearchModal";

const ICON_PRESS = { type: "spring", stiffness: 500, damping: 30 } as const;

export default function Topbar({ children }: { children?: React.ReactNode }) {
  const { user } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);

  if (!user) return null;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <>
      <header className="glass-chrome sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border/70 px-4 shadow-card md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {children}
          <div className="hidden min-w-0 md:block">
            <p className="text-xs text-on-neutral">{getGreeting()}</p>
            <p className="truncate text-sm font-medium text-on-surface">
              Welcome back, <span className="text-primary">{user.name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 md:gap-2">
          <motion.button
            type="button"
            onClick={() => setSearchOpen(true)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={ICON_PRESS}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-on-neutral transition-colors hover:bg-on-surface/5 hover:text-on-surface"
            aria-label="Open search"
          >
            <Search size={16} />
          </motion.button>

          <motion.button
            type="button"
            aria-label="Notifications"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={ICON_PRESS}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl text-on-neutral transition-colors hover:bg-on-surface/5 hover:text-on-surface"
          >
            <Bell size={16} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
          </motion.button>

          <motion.button
            type="button"
            aria-label="Settings"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={ICON_PRESS}
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-on-neutral transition-colors hover:bg-on-surface/5 hover:text-on-surface md:flex"
          >
            <Settings size={16} />
          </motion.button>

          <div className="flex items-center gap-2.5 border-l border-border pl-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground ring-2 ring-surface/80">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="hidden lg:block">
              <p className="text-sm font-medium leading-tight text-on-surface">{user.name}</p>
              <p className="text-xs capitalize leading-tight text-on-neutral">{user.role.replace("_", " ")}</p>
            </div>
          </div>
        </div>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
