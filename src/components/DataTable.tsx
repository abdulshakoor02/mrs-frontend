"use client";

import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Inbox } from "lucide-react";

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  emptyMessage?: string;
}

/** Rounded glass icon/pager button. */
const iconButton =
  "grid h-8 w-8 place-items-center rounded-full border border-white/60 bg-white/40 text-on-neutral shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] transition-all duration-150 hover:bg-white/75 hover:text-primary active:scale-95 disabled:pointer-events-none disabled:opacity-40";

/** The shared Glass Studio surface: rgba(255,255,255,.62), blur 22px, white border, inset highlight. */
const glassCard =
  "relative overflow-hidden rounded-[24px] border border-white/60 bg-white/62 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.55]";

export default function DataTable<T extends Record<string, any>>({
  columns,
  data,
  total,
  page,
  limit,
  onPageChange,
  emptyMessage = "No records found.",
}: DataTableProps<T>) {
  const totalPages = Math.ceil(total / limit);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const showEllipsis = totalPages > 7;
    if (!showEllipsis) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (page <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (page >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = page - 1; i <= page + 1; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  if (total === 0) {
    return (
      <div className={glassCard}>
        {/* specular sheen */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(255,255,255,0.55),transparent_38%)] opacity-70"
        />
        <div className="relative flex min-h-[280px] flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/70 bg-white/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)]">
            <Inbox size={26} strokeWidth={1.75} className="text-on-neutral" aria-hidden />
          </div>
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-on-surface">{emptyMessage}</p>
            <p className="text-xs text-on-neutral">Adjust your search or filters, or check back later.</p>
          </div>
        </div>
      </div>
    );
  }

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className={`${glassCard} transition-shadow duration-300 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_24px_44px_-22px_rgba(13,46,36,0.38)]`}>
      {/* specular sheen */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(255,255,255,0.55),transparent_38%)] opacity-70"
      />
      <div className="relative z-10 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-on-surface/10 bg-white/25">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="whitespace-nowrap px-5 py-3.5 text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-on-neutral"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <motion.tbody
            key={page}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {data.map((row, i) => (
              <tr
                key={row.id ?? i}
                className="border-b border-on-surface/[0.07] transition-colors duration-150 last:border-b-0 hover:bg-white/35"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-3.5 text-[13px] text-on-surface">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </motion.tbody>
        </table>
      </div>
      <div className="relative z-10 flex flex-col gap-3 border-t border-white/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-on-neutral sm:text-sm">
          Showing <span className="font-medium text-on-surface">{start}</span> -{" "}
          <span className="font-medium text-on-surface">{end}</span> of{" "}
          <span className="font-medium text-on-surface">{total}</span>
        </span>
        <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            aria-label="First page"
            onClick={() => onPageChange(1)}
            disabled={page <= 1}
            className={iconButton}
          >
            <ChevronsLeft size={14} />
          </button>
          <button
            type="button"
            aria-label="Previous page"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className={iconButton}
          >
            <ChevronLeft size={14} />
          </button>
          {getPageNumbers().map((p, i) => (
            <button
              type="button"
              key={i}
              aria-label={typeof p === "number" ? `Page ${p}` : undefined}
              aria-current={p === page ? "page" : undefined}
              onClick={() => typeof p === "number" && onPageChange(p)}
              disabled={p === "..."}
              className={`h-8 min-w-[32px] rounded-full px-2 text-xs font-semibold transition-all duration-150 ${
                p === page
                  ? "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_23px_-12px_rgba(10,50,42,0.6)]"
                  : p === "..."
                  ? "cursor-default text-on-neutral"
                  : "text-on-neutral hover:bg-white/70 hover:text-primary active:scale-95"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            aria-label="Next page"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className={iconButton}
          >
            <ChevronRight size={14} />
          </button>
          <button
            type="button"
            aria-label="Last page"
            onClick={() => onPageChange(totalPages)}
            disabled={page >= totalPages}
            className={iconButton}
          >
            <ChevronsRight size={14} />
          </button>
        </nav>
      </div>
    </div>
  );
}
