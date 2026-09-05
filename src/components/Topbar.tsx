"use client";

import { useAuth } from "@/hooks/useAuth";
import { Bell, Search, Settings } from "lucide-react";
import { useState } from "react";
import SearchModal from "@/components/SearchModal";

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
      <header className="h-14 bg-surface border-b border-border flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-3 flex-1">
          {children}
          <div className="hidden md:block">
            <p className="text-xs text-on-neutral">{getGreeting()}</p>
            <p className="text-sm font-medium text-on-surface">
              Welcome back, <span className="text-primary">{user.name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 md:gap-2">
          <button
            onClick={() => setSearchOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-neutral text-on-neutral hover:text-on-surface transition-colors"
            aria-label="Open search"
          >
            <Search size={16} />
          </button>

          <button aria-label="Notifications" className="relative w-9 h-9 flex items-center justify-center rounded-md hover:bg-neutral text-on-neutral hover:text-on-surface transition-colors">
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full ring-2 ring-surface" />
          </button>

          <button aria-label="Settings" className="hidden md:flex w-9 h-9 items-center justify-center rounded-md hover:bg-neutral text-on-neutral hover:text-on-surface transition-colors">
            <Settings size={16} />
          </button>

          <div className="flex items-center gap-2.5 pl-3 border-l border-border">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-medium">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="hidden lg:block">
              <p className="text-sm font-medium text-on-surface leading-tight">{user.name}</p>
              <p className="text-xs text-on-neutral capitalize leading-tight">{user.role.replace("_", " ")}</p>
            </div>
          </div>
        </div>
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
