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
  const sidebarWidth = collapsed ? "w-[72px]" : "w-[260px]";

  // Stable callback: closes mobile sidebar (if applicable) then navigates
  const handleNav = useCallback(
    (href: string) => {
      onClose?.();
      router.push(href);
    },
    [onClose, router]
  );

  const Logo = () => (
    <div className="h-16 flex items-center justify-between px-5 border-b border-border">
      <div className="flex items-center gap-2.5 overflow-hidden">
        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
          <HeartPulse className="w-5 h-5 text-accent" />
        </div>
        <span className={`text-lg font-bold text-on-surface tracking-tight whitespace-nowrap transition-all duration-300 ${collapsed ? "opacity-0 w-0" : "opacity-100"}`}>
          MRS
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1 rounded-md hover:bg-neutral text-on-neutral transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 rounded-md hover:bg-neutral text-on-neutral">
            <X size={18} />
          </button>
        )}
      </div>
    </div>
  );

  // Navigation items rendered as <button> elements.
  // Buttons work reliably with both React synthetic onClick AND native DOM click
  // events (browser_click, keyboard Enter, screen readers, touch).
  const Nav = () => (
    <nav className="flex-1 py-3 px-2.5 space-y-0.5 overflow-y-auto overflow-x-hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <button
            key={item.href}
            onClick={() => handleNav(item.href)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative w-full text-left ${
              active
                ? "bg-accent-tint text-accent shadow-sm"
                : "text-sidebar-text hover:bg-sidebar-hover hover:text-on-surface"
            }`}
            title={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={18} className={`flex-shrink-0 ${active ? "text-accent" : "text-on-neutral group-hover:text-on-surface"}`} />
            <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? "opacity-0 w-0" : "opacity-100"}`}>
              {item.label}
            </span>
            {active && (
              <span className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-accent rounded-r-full transition-all duration-300 ${collapsed ? "left-[66px]" : ""}`} />
            )}
          </button>
        );
      })}
    </nav>
  );

  const Footer = () => (
    <div className="p-3 border-t border-border">
      {/* User mini profile */}
      <div className={`flex items-center gap-3 px-2 py-2 mb-2 rounded-xl hover:bg-neutral transition-colors ${collapsed ? "justify-center" : ""}`}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-tertiary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {user.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div className={`overflow-hidden transition-all duration-300 ${collapsed ? "opacity-0 w-0" : "opacity-100"}`}>
          <p className="text-sm font-semibold text-on-surface truncate">{user.name}</p>
          <p className="text-xs text-on-neutral capitalize">{user.role.replace("_", " ")}</p>
        </div>
      </div>
      <button
        onClick={logout}
        className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-danger/70 hover:text-danger hover:bg-danger-tint rounded-xl transition-all duration-200 w-full ${collapsed ? "justify-center" : ""}`}
        title={collapsed ? "Logout" : undefined}
      >
        <LogOut size={18} />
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
      className={`lg:hidden fixed inset-y-0 left-0 w-[260px] bg-sidebar-bg border-r border-border flex-col z-50 transform transition-transform duration-300 ease-out ${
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
