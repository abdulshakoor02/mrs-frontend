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

/** Glass Studio shell geometry. The dashboard layout offsets content by the
 *  sidebar's OUTER width: 12px left margin + 248px capsule = 260px expanded,
 *  12px + 68px = 80px collapsed. */
const SIDEBAR_W = 248;
const SIDEBAR_COLLAPSED_W = 68;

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

/** Floating glass capsule shared by the desktop rail and the mobile drawer. */
const CAPSULE =
  "flex-col overflow-hidden rounded-r-[30px] border border-white/55 bg-white/50 " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_24px_44px_-22px_rgba(13,46,36,0.28)] " +
  "backdrop-blur-[26px] backdrop-saturate-[1.65]";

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
      className={`relative z-10 flex h-16 flex-shrink-0 items-center ${
        isCollapsed ? "justify-center px-1" : "justify-between gap-2 px-2"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5 overflow-hidden">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow">
          <HeartPulse className="h-[18px] w-[18px]" aria-hidden />
        </div>
        <motion.span
          initial={false}
          animate={{ opacity: isCollapsed ? 0 : 1, x: isCollapsed ? -4 : 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className={`font-display overflow-hidden whitespace-nowrap text-[19px] font-bold leading-none tracking-[-0.03em] text-on-surface ${
            isCollapsed ? "w-0" : "w-auto"
          }`}
        >
          <span className="flex flex-col">
            MRS
            <small className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-on-neutral">
              Medical Records
            </small>
          </span>
        </motion.span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-1.5 text-on-neutral transition-colors hover:bg-white/55 hover:text-on-surface lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={16} aria-hidden />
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
        className="relative z-10 flex-1 space-y-1 overflow-x-hidden overflow-y-auto py-2"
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
              className={`group relative flex w-full items-center rounded-full py-2.5 text-left text-[13.5px] font-medium transition-colors duration-200 ${
                isCollapsed ? "justify-center px-0" : "gap-3 px-3.5"
              } ${
                active
                  ? "text-sidebar-active-text"
                  : "text-sidebar-text hover:bg-white/55 hover:text-on-surface"
              }`}
            >
              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 520, damping: 42 }}
                  className="absolute inset-0 rounded-full bg-sidebar-active shadow-pill"
                />
              )}
              <Icon
                size={17}
                aria-hidden
                className={`relative z-10 flex-shrink-0 ${
                  active
                    ? "text-sidebar-active-text"
                    : "text-on-neutral transition-colors group-hover:text-on-surface"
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
    <div className="relative z-10 flex-shrink-0 border-t border-white/50 pt-3">
      <div
        className={`mb-1.5 flex items-center gap-2.5 rounded-2xl px-2 py-2 ${
          isCollapsed ? "justify-center px-0" : ""
        }`}
      >
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-accent-tint text-[11px] font-semibold text-primary">
          {user.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <motion.div
          initial={false}
          animate={{ opacity: isCollapsed ? 0 : 1, x: isCollapsed ? -4 : 0 }}
          transition={{ duration: 0.18, ease: EASE_OUT }}
          className={`overflow-hidden ${isCollapsed ? "w-0" : "w-auto"}`}
        >
          <p className="truncate text-[12.5px] font-semibold text-on-surface">{user.name}</p>
          <p className="truncate text-[11px] capitalize text-on-neutral">{user.role.replace("_", " ")}</p>
        </motion.div>
      </div>
      <button
        type="button"
        onClick={logout}
        title={isCollapsed ? "Logout" : undefined}
        className={`flex w-full items-center rounded-full py-2 text-[13px] font-medium text-on-neutral transition-colors duration-200 hover:bg-white/55 hover:text-on-surface ${
          isCollapsed ? "justify-center px-0" : "gap-3 px-3.5"
        }`}
      >
        <LogOut size={16} className="flex-shrink-0" aria-hidden />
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

  const atmosphere = (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 rounded-r-[inherit] bg-[radial-gradient(100%_40%_at_50%_0%,rgba(120,205,178,0.2),transparent_70%)]"
    />
  );

  return (
    <>
      {/* Desktop: floating glass capsule, 12px inset. Outer width = 12 + 248 (or 12 + 68). */}
      <motion.aside
        aria-label="Primary"
        initial={{ width: collapsed ? SIDEBAR_COLLAPSED_W : SIDEBAR_W }}
        animate={{ width: collapsed ? SIDEBAR_COLLAPSED_W : SIDEBAR_W }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className={`fixed bottom-3 left-3 top-3 z-50 hidden min-h-[calc(100vh-24px)] px-3 pb-4 pt-2 lg:flex ${CAPSULE}`}
      >
        {atmosphere}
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
          className="absolute right-2 top-[20px] z-20 flex h-6 w-6 items-center justify-center rounded-full border border-white/70 bg-white/75 text-on-neutral shadow-card backdrop-blur-md transition-colors hover:text-on-surface"
        >
          {collapsed ? <ChevronRight size={13} aria-hidden /> : <ChevronLeft size={13} aria-hidden />}
        </motion.button>
      </motion.aside>

      {/* Mobile drawer */}
      <motion.aside
        aria-label="Primary"
        initial={{ x: isOpen ? 0 : "-100%" }}
        animate={{ x: isOpen ? 0 : "-100%" }}
        transition={{ duration: 0.32, ease: EASE_OUT }}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] rounded-r-[28px] px-3 pb-4 pt-2 shadow-float lg:hidden ${CAPSULE}`}
      >
        {atmosphere}
        {renderLogo(false)}
        {renderNav(false, "sidebar-active-mobile")}
        {renderFooter(false)}
      </motion.aside>
    </>
  );
}
