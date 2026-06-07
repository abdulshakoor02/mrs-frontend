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
    // Protect super-admin routes from non-super-admin roles
    if (role !== "super_admin" && pathname.startsWith("/dashboard/super-admin")) {
      router.push("/dashboard/doctor");
    }
  }, [user, pathname, router]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-accent/20 border-t-accent animate-spin" />
          <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-transparent border-t-accent/40 animate-spin" style={{ animationDuration: "1.5s" }} />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-neutral flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? "lg:ml-[72px]" : "lg:ml-[260px]"}`}>
        <Topbar>
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-neutral text-on-surface transition-colors"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        </Topbar>
        <main className="p-4 md:p-6 lg:p-8 max-w-[1440px]">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
