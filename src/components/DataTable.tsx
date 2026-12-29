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

const iconButton =
  "p-1.5 rounded-lg text-on-neutral transition-all duration-150 hover:bg-neutral hover:text-on-surface active:scale-95 disabled:pointer-events-none disabled:opacity-40";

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
      <div className="bg-surface rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="min-h-[280px] flex flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-neutral ring-1 ring-border-light flex items-center justify-center">
            <Inbox size={26} strokeWidth={1.75} className="text-on-neutral" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-on-surface">{emptyMessage}</p>
            <p className="text-xs text-on-neutral">Adjust your search or filters, or check back later.</p>
          </div>
        </div>
      </div>
    );
  }

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="bg-surface rounded-2xl border border-border shadow-card overflow-hidden transition-shadow duration-200">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-neutral/60 border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-on-neutral whitespace-nowrap"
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
                className="border-b border-border-light last:border-b-0 transition-colors duration-150 hover:bg-accent-tint/40"
              >
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-3.5 text-sm text-on-surface">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </motion.tbody>
        </table>
      </div>
      <div className="flex flex-col gap-3 px-5 py-3.5 border-t border-border sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs text-on-neutral sm:text-sm">
          Showing <span className="font-medium text-on-surface">{start}</span> - <span className="font-medium text-on-surface">{end}</span> of <span className="font-medium text-on-surface">{total}</span>
        </span>
        <nav aria-label="Pagination" className="flex items-center gap-1">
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
              className={`min-w-[30px] h-8 px-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                p === page
                  ? "bg-primary text-white shadow-card"
                  : p === "..."
                  ? "text-on-neutral cursor-default"
                  : "text-on-neutral hover:bg-neutral hover:text-on-surface active:scale-95"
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
