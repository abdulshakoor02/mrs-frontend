"use client";

import { useAuth } from "@/hooks/useAuth";
import { Bell, Search, Settings } from "lucide-react";
import { useState } from "react";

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
    <header className="h-16 bg-surface/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3 flex-1">
        {children}
        <div className="hidden md:block">
          <p className="text-xs text-on-neutral font-medium">{getGreeting()}</p>
          <p className="text-sm font-semibold text-on-surface">
            Welcome back, <span className="text-accent">{user.name}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {/* Search */}
        <div className={`hidden sm:flex items-center bg-neutral rounded-xl transition-all duration-300 overflow-hidden ${searchOpen ? "w-64 px-3" : "w-10 px-0"}`}>
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="w-10 h-10 flex items-center justify-center text-on-neutral hover:text-on-surface flex-shrink-0"
          >
            <Search size={18} />
          </button>
          {searchOpen && (
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent text-sm text-on-surface placeholder:text-on-neutral outline-none w-full"
              autoFocus
              onBlur={() => setSearchOpen(false)}
            />
          )}
        </div>

        {/* Notifications */}
        <button className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-neutral text-on-neutral hover:text-on-surface transition-all duration-200">
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-danger rounded-full ring-2 ring-surface animate-pulse" />
        </button>

        {/* Settings */}
        <button className="hidden md:flex w-10 h-10 items-center justify-center rounded-xl hover:bg-neutral text-on-neutral hover:text-on-surface transition-all duration-200">
          <Settings size={18} />
        </button>

        {/* User pill */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-border">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-accent to-tertiary flex items-center justify-center text-white text-sm font-bold shadow-md shadow-accent/20">
            {user.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="hidden lg:block">
            <p className="text-sm font-semibold text-on-surface leading-tight">{user.name}</p>
            <p className="text-xs text-on-neutral capitalize leading-tight">{user.role.replace("_", " ")}</p>
          </div>
          <span className="hidden md:inline-flex text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent-tint text-accent">
            {user.role === "super_admin" ? "Super" : user.role}
          </span>
        </div>
      </div>
    </header>
  );
}
