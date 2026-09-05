"use client";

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
      <div className="bg-surface rounded-lg border border-border overflow-hidden">
        <div className="min-h-[280px] flex flex-col items-center justify-center gap-4 p-8">
          <div className="w-14 h-14 rounded-lg bg-neutral flex items-center justify-center">
            <Inbox size={24} className="text-on-neutral" />
          </div>
          <p className="text-sm text-on-neutral">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="bg-surface rounded-lg border border-border overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-neutral/60 border-b border-border">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-on-neutral"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr
                key={row.id ?? i}
                className="border-b border-border/60 last:border-b-0 hover:bg-accent-tint/20 transition-colors duration-150"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="px-5 py-3 text-sm text-on-surface"
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between px-5 py-3 border-t border-border">
        <span className="text-sm text-on-neutral">
          Showing <span className="font-medium text-on-surface">{start}</span> - <span className="font-medium text-on-surface">{end}</span> of <span className="font-medium text-on-surface">{total}</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange(1)}
            disabled={page <= 1}
            className="p-1.5 rounded-md hover:bg-neutral disabled:opacity-30 disabled:hover:bg-transparent text-on-neutral hover:text-on-surface transition-colors"
          >
            <ChevronsLeft size={14} />
          </button>
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-md hover:bg-neutral disabled:opacity-30 disabled:hover:bg-transparent text-on-neutral hover:text-on-surface transition-colors"
          >
            <ChevronLeft size={14} />
          </button>
          {getPageNumbers().map((p, i) => (
            <button
              key={i}
              onClick={() => typeof p === "number" && onPageChange(p)}
              disabled={p === "..."}
              className={`min-w-[28px] h-7 px-2 rounded-md text-xs font-medium transition-colors ${
                p === page
                  ? "bg-primary text-white"
                  : p === "..."
                  ? "text-on-neutral cursor-default"
                  : "text-on-neutral hover:bg-neutral hover:text-on-surface"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-md hover:bg-neutral disabled:opacity-30 disabled:hover:bg-transparent text-on-neutral hover:text-on-surface transition-colors"
          >
            <ChevronRight size={14} />
          </button>
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-md hover:bg-neutral disabled:opacity-30 disabled:hover:bg-transparent text-on-neutral hover:text-on-surface transition-colors"
          >
            <ChevronsRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
