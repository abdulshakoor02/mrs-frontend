"use client";

import { useAuth } from "@/hooks/useAuth";
import { Bell, User } from "lucide-react";

export default function Topbar() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <header className="h-16 bg-surface border-b border-border flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="text-sm text-on-neutral">
        Welcome back, <span className="font-medium text-on-surface">{user.name}</span>
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 text-on-neutral hover:text-on-surface">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
            <User size={16} />
          </div>
          <span className="text-sm font-medium text-on-surface">{user.name}</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-accent-tint text-accent capitalize">
            {user.role}
          </span>
        </div>
      </div>
    </header>
  );
}
