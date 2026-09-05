"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Menu } from "lucide-react";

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
      <div className="min-h-screen flex items-center justify-center bg-neutral">
        <div className="w-10 h-10 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-neutral flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "lg:ml-[68px]" : "lg:ml-[248px]"}`}>
        <Topbar>
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-md hover:bg-neutral text-on-surface transition-colors"
            aria-label="Open menu"
          >
            <Menu size={18} />
          </button>
        </Topbar>
        <main className="p-4 md:p-6 lg:p-8 max-w-[1440px]">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
