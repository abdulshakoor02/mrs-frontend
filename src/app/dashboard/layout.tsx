"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ErrorBoundary from "@/components/ErrorBoundary";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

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
  }, [user, pathname, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-neutral flex">
      <Sidebar />
      <div className="flex-1 ml-[260px]">
        <Topbar />
        <main className="p-6 max-w-[1440px]">
          <ErrorBoundary>{children}</ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
