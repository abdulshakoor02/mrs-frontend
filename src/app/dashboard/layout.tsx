"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ErrorBoundary from "@/components/ErrorBoundary";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    const role = user.role;
    if (role === "super_admin" && !pathname.startsWith("/dashboard/super-admin")) {
      router.push("/dashboard/super-admin");
    } else if (role === "patient" && !pathname.startsWith("/dashboard/patient")) {
      router.push("/dashboard/patient");
    } else if ((role === "doctor" || role === "admin" || role === "receptionist") && !pathname.startsWith("/dashboard/doctor")) {
      router.push("/dashboard/doctor");
    }
    if (role !== "super_admin" && pathname.startsWith("/dashboard/super-admin")) {
      router.push("/dashboard/doctor");
    }
  }, [user, pathname, router]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="app-ambient-bg flex min-h-screen items-center justify-center">
        <div
          role="status"
          aria-label="Loading"
          className="h-10 w-10 animate-spin rounded-full border-2 border-primary/20 border-t-primary"
        />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="app-ambient-bg flex min-h-screen">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="fixed inset-0 z-40 bg-on-surface/30 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div
        className={`min-w-0 flex-1 transition-[margin-left] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          sidebarCollapsed ? "lg:ml-[80px]" : "lg:ml-[260px]"
        }`}
      >
        <Topbar>
          <motion.button
            type="button"
            onClick={() => setSidebarOpen(true)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface transition-colors hover:bg-surface lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </motion.button>
        </Topbar>
        <main className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
