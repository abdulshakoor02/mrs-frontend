"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useCallback } from "react";
import { motion } from "motion/react";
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

/** Snappy easing shared with the rest of the shell. */
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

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

  const handleNav = useCallback(
    (href: string) => {
      onClose?.();
      router.push(href);
    },
    [onClose, router]
  );

  if (!user) return null;

  const items = navItems[user.role] || [];

  const renderLogo = (isCollapsed: boolean) => (
    <div
      className={`flex h-14 items-center border-b border-border/70 ${
        isCollapsed ? "justify-center px-2" : "justify-between gap-2 px-4"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5 overflow-hidden">
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-primary shadow-glow">
          <HeartPulse className="h-4 w-4 text-primary-foreground" />
        </div>
        <motion.span
          initial={false}
          animate={{ opacity: isCollapsed ? 0 : 1, x: isCollapsed ? -4 : 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className={`overflow-hidden whitespace-nowrap text-base font-semibold tracking-tight text-on-surface ${
            isCollapsed ? "w-0" : "w-auto"
          }`}
        >
          MRS
        </motion.span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-on-neutral transition-colors hover:bg-sidebar-hover lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );

  const renderNav = (isCollapsed: boolean, layoutId: string) => {
    // Parent hrefs (e.g. /dashboard/doctor) prefix-match their child routes too.
    // Resolve to the most specific match so only one item is active and the
    // shared layoutId indicator never exists twice at the same time.
    const activeHref = items
      .filter((item) => pathname === item.href || pathname.startsWith(item.href + "/"))
      .reduce<string | undefined>(
        (best, item) => (!best || item.href.length > best.length ? item.href : best),
        undefined
      );

    return (
      <nav
        aria-label={isCollapsed ? "Main navigation (collapsed)" : "Main navigation"}
        className="flex-1 space-y-1 overflow-x-hidden overflow-y-auto px-3 py-4"
      >
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === activeHref;
          return (
          <motion.button
            key={item.href}
            type="button"
            onClick={() => handleNav(item.href)}
            title={isCollapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={`group relative flex w-full items-center rounded-xl py-2 text-left text-sm font-medium transition-colors duration-200 ${
              isCollapsed ? "justify-center px-0" : "gap-3 px-3"
            } ${
              active
                ? "text-sidebar-active-text"
                : "text-sidebar-text hover:bg-sidebar-hover hover:text-on-surface"
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 520, damping: 42 }}
                className="absolute inset-0 rounded-xl bg-sidebar-active shadow-card"
              >
                {!isCollapsed && (
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                )}
              </motion.span>
            )}
            <Icon
              size={16}
              className={`relative z-10 flex-shrink-0 ${
                active ? "text-sidebar-active-text" : "text-on-neutral transition-colors group-hover:text-on-surface"
              }`}
            />
            <motion.span
              initial={false}
              animate={{ opacity: isCollapsed ? 0 : 1, x: isCollapsed ? -6 : 0 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
              className={`relative z-10 overflow-hidden whitespace-nowrap ${isCollapsed ? "w-0" : "w-auto"}`}
            >
              {item.label}
            </motion.span>
          </motion.button>
        );
      })}
      </nav>
    );
  };

  const renderFooter = (isCollapsed: boolean) => (
    <div className="border-t border-border/70 p-3">
      <div
        className={`mb-2 flex items-center gap-3 rounded-xl px-2 py-2 ${
          isCollapsed ? "justify-center px-0" : ""
        }`}
      >
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground shadow-card">
          {user.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <motion.div
          initial={false}
          animate={{ opacity: isCollapsed ? 0 : 1, x: isCollapsed ? -4 : 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className={`overflow-hidden ${isCollapsed ? "w-0" : "w-auto"}`}
        >
          <p className="truncate text-sm font-medium text-on-surface">{user.name}</p>
          <p className="text-xs capitalize text-on-neutral">{user.role.replace("_", " ")}</p>
        </motion.div>
      </div>
      <button
        type="button"
        onClick={logout}
        title={isCollapsed ? "Logout" : undefined}
        className={`flex w-full items-center rounded-xl py-2 text-sm font-medium text-on-neutral transition-colors duration-200 hover:bg-danger-tint hover:text-danger ${
          isCollapsed ? "justify-center px-0" : "gap-3 px-3"
        }`}
      >
        <LogOut size={16} className="flex-shrink-0" />
        <motion.span
          initial={false}
          animate={{ opacity: isCollapsed ? 0 : 1, x: isCollapsed ? -6 : 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className={`overflow-hidden whitespace-nowrap ${isCollapsed ? "w-0" : "w-auto"}`}
        >
          Logout
        </motion.span>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        initial={{ width: collapsed ? 68 : 248 }}
        animate={{ width: collapsed ? 68 : 248 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className="glass-chrome fixed left-0 top-0 z-50 hidden min-h-screen flex-col border-r border-border/70 lg:flex"
      >
        {renderLogo(collapsed)}
        {renderNav(collapsed, "sidebar-active-desktop")}
        {renderFooter(collapsed)}
        <motion.button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="absolute -right-3 top-[18px] flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface text-on-neutral shadow-card transition-colors hover:text-on-surface"
        >
          {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
        </motion.button>
      </motion.aside>

      {/* Mobile drawer */}
      <motion.aside
        initial={{ x: isOpen ? 0 : "-100%" }}
        animate={{ x: isOpen ? 0 : "-100%" }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className="glass-chrome fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-border/70 shadow-float lg:hidden"
      >
        {renderLogo(false)}
        {renderNav(false, "sidebar-active-mobile")}
        {renderFooter(false)}
      </motion.aside>
    </>
  );
}
