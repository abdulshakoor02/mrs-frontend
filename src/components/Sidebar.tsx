"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useCallback } from "react";
import {
  LayoutDashboard,
  Users,
  Calendar,
  FileText,
  Receipt,
  FolderOpen,
  Building2,
  LogOut,
  X,
  HeartPulse,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navItems: Record<string, { label: string; href: string; icon: React.ElementType; perm: string }[]> = {
  super_admin: [
    { label: "Dashboard", href: "/dashboard/super-admin", icon: LayoutDashboard, perm: "*" },
    { label: "Tenants", href: "/dashboard/super-admin/tenants", icon: Building2, perm: "*" },
  ],
  admin: [
    { label: "Dashboard", href: "/dashboard/doctor", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Patients", href: "/dashboard/doctor/patients", icon: Users, perm: "patients:read" },
    { label: "Doctors", href: "/dashboard/doctor/doctors", icon: Users, perm: "users:read" },
    { label: "Appointments", href: "/dashboard/doctor/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Prescriptions", href: "/dashboard/doctor/prescriptions", icon: FileText, perm: "prescriptions:read" },
    { label: "Invoices", href: "/dashboard/doctor/invoices", icon: Receipt, perm: "invoices:read" },
    { label: "Reports", href: "/dashboard/doctor/reports", icon: FolderOpen, perm: "reports:read" },
  ],
  doctor: [
    { label: "Dashboard", href: "/dashboard/doctor", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Patients", href: "/dashboard/doctor/patients", icon: Users, perm: "patients:read" },
    { label: "Appointments", href: "/dashboard/doctor/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Prescriptions", href: "/dashboard/doctor/prescriptions", icon: FileText, perm: "prescriptions:read" },
    { label: "Invoices", href: "/dashboard/doctor/invoices", icon: Receipt, perm: "invoices:read" },
    { label: "Reports", href: "/dashboard/doctor/reports", icon: FolderOpen, perm: "reports:read" },
  ],
  patient: [
    { label: "Dashboard", href: "/dashboard/patient", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Appointments", href: "/dashboard/patient/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Prescriptions", href: "/dashboard/patient/prescriptions", icon: FileText, perm: "prescriptions:read" },
    { label: "Invoices", href: "/dashboard/patient/invoices", icon: Receipt, perm: "invoices:read" },
  ],
  receptionist: [
    { label: "Dashboard", href: "/dashboard/doctor", icon: LayoutDashboard, perm: "dashboard:read" },
    { label: "Patients", href: "/dashboard/doctor/patients", icon: Users, perm: "patients:read" },
    { label: "Appointments", href: "/dashboard/doctor/appointments", icon: Calendar, perm: "appointments:read" },
    { label: "Invoices", href: "/dashboard/doctor/invoices", icon: Receipt, perm: "invoices:read" },
  ],
};

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function Sidebar({ isOpen, onClose, collapsed = false, onToggleCollapse }: SidebarProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  const items = navItems[user.role] || [];
  const sidebarWidth = collapsed ? "w-[68px]" : "w-[248px]";

  const handleNav = useCallback(
    (href: string) => {
      onClose?.();
      router.push(href);
    },
    [onClose, router]
  );

  const Logo = () => (
    <div className="h-14 flex items-center justify-between px-4 border-b border-border">
      <div className="flex items-center gap-2.5 overflow-hidden">
        <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
          <HeartPulse className="w-4 h-4 text-white" />
        </div>
        <span className={`text-base font-semibold text-on-surface tracking-tight whitespace-nowrap transition-all duration-300 ${collapsed ? "opacity-0 w-0" : "opacity-100"}`}>
          MRS
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-md hover:bg-sidebar-hover text-on-neutral transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
        </button>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-md hover:bg-sidebar-hover text-on-neutral">
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );

  const Nav = () => (
    <nav className="flex-1 py-3 px-3 space-y-0.5 overflow-y-auto overflow-x-hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <button
            key={item.href}
            onClick={() => handleNav(item.href)}
            className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-150 group relative w-full text-left ${
              active
                ? "bg-sidebar-active text-sidebar-active-text"
                : "text-sidebar-text hover:bg-sidebar-hover hover:text-on-surface"
            }`}
            title={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={16} className={`flex-shrink-0 ${active ? "text-sidebar-active-text" : "text-on-neutral group-hover:text-on-surface"}`} />
            <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? "opacity-0 w-0" : "opacity-100"}`}>
              {item.label}
            </span>
            {active && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full" />
            )}
          </button>
        );
      })}
    </nav>
  );

  const Footer = () => (
    <div className="p-3 border-t border-border">
      <div className={`flex items-center gap-3 px-2 py-2 mb-2 rounded-md hover:bg-sidebar-hover transition-colors ${collapsed ? "justify-center" : ""}`}>
        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
          {user.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div className={`overflow-hidden transition-all duration-300 ${collapsed ? "opacity-0 w-0" : "opacity-100"}`}>
          <p className="text-sm font-medium text-on-surface truncate">{user.name}</p>
          <p className="text-xs text-on-neutral capitalize">{user.role.replace("_", " ")}</p>
        </div>
      </div>
      <button
        onClick={logout}
        className={`flex items-center gap-3 px-3 py-2 text-sm font-medium text-on-neutral hover:text-danger hover:bg-danger-tint rounded-md transition-all duration-150 w-full ${collapsed ? "justify-center" : ""}`}
        title={collapsed ? "Logout" : undefined}
      >
        <LogOut size={16} />
        <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? "opacity-0 w-0" : "opacity-100"}`}>
          Logout
        </span>
      </button>
    </div>
  );

  const SidebarContent = () => (
    <div className={`${sidebarWidth} min-h-screen bg-sidebar-bg border-r border-border flex-col fixed left-0 top-0 z-50 hidden lg:flex transition-all duration-300 ease-out`}>
      <Logo />
      <Nav />
      <Footer />
    </div>
  );

  const MobileSidebar = () => (
    <aside
      className={`lg:hidden fixed inset-y-0 left-0 w-[248px] bg-sidebar-bg border-r border-border flex-col z-50 transform transition-transform duration-300 ease-out ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <Logo />
      <Nav />
      <Footer />
    </aside>
  );

  return (
    <>
      <SidebarContent />
      <MobileSidebar />
    </>
  );
}
