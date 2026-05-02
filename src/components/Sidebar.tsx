"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  Receipt,
  FolderOpen,
  Building2,
  LogOut,
} from "lucide-react";

const navItems: Record<string, { label: string; href: string; icon: React.ElementType; perm: string }[]> = {
  super_admin: [
    { label: "Dashboard", href: "/super-admin", icon: LayoutDashboard, perm: "*" },
    { label: "Tenants", href: "/super-admin/tenants", icon: Building2, perm: "*" },
  ],
  admin: [
    { label: "Dashboard", href: "/doctor", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Patients", href: "/doctor/patients", icon: Users, perm: "patients:read" },
    { label: "Doctors", href: "/doctor/doctors", icon: Users, perm: "users:read" },
    { label: "Appointments", href: "/doctor/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Prescriptions", href: "/doctor/prescriptions", icon: FileText, perm: "prescriptions:read" },
    { label: "Invoices", href: "/doctor/invoices", icon: Receipt, perm: "invoices:read" },
    { label: "Reports", href: "/doctor/reports", icon: FolderOpen, perm: "reports:read" },
  ],
  doctor: [
    { label: "Dashboard", href: "/doctor", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Patients", href: "/doctor/patients", icon: Users, perm: "patients:read" },
    { label: "Appointments", href: "/doctor/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Prescriptions", href: "/doctor/prescriptions", icon: FileText, perm: "prescriptions:read" },
    { label: "Invoices", href: "/doctor/invoices", icon: Receipt, perm: "invoices:read" },
    { label: "Reports", href: "/doctor/reports", icon: FolderOpen, perm: "reports:read" },
  ],
  patient: [
    { label: "Dashboard", href: "/patient", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Appointments", href: "/patient/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Prescriptions", href: "/patient/prescriptions", icon: FileText, perm: "prescriptions:read" },
    { label: "Invoices", href: "/patient/invoices", icon: Receipt, perm: "invoices:read" },
    { label: "Reports", href: "/patient/reports", icon: FolderOpen, perm: "reports:read" },
  ],
  receptionist: [
    { label: "Dashboard", href: "/doctor", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Patients", href: "/doctor/patients", icon: Users, perm: "patients:read" },
    { label: "Appointments", href: "/doctor/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Invoices", href: "/doctor/invoices", icon: Receipt, perm: "invoices:read" },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  if (!user) return null;

  const items = navItems[user.role] || [];

  return (
    <aside className="w-[260px] min-h-screen bg-primary text-primary-foreground flex flex-col fixed left-0 top-0">
      <div className="h-16 flex items-center px-6 border-b border-primary-foreground/10">
        <span className="text-xl font-bold">MRS</span>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-[6px] text-sm transition-colors ${
                active
                  ? "bg-primary-active text-primary-foreground"
                  : "text-primary-foreground/70 hover:bg-primary-hover hover:text-primary-foreground"
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-primary-foreground/10">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 text-sm text-primary-foreground/70 hover:text-primary-foreground w-full"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}
