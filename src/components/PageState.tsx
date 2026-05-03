"use client";

import { Loader2, AlertCircle, Inbox } from "lucide-react";

interface PageStateProps {
  loading: boolean;
  error: string | null;
  empty?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}

export default function PageState({
  loading,
  error,
  empty = false,
  emptyMessage = "No data found.",
  onRetry,
  children,
}: PageStateProps) {
  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-accent/20 border-t-accent animate-spin" />
          <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-transparent border-t-accent/40 animate-spin" style={{ animationDuration: "1.5s" }} />
        </div>
        <p className="text-sm text-on-neutral font-medium">Loading data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 p-8">
        <div className="w-16 h-16 rounded-2xl bg-danger-tint flex items-center justify-center shadow-sm">
          <AlertCircle size={28} className="text-danger" />
        </div>
        <p className="text-sm text-on-neutral text-center max-w-md leading-relaxed">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-5 py-2.5 bg-accent text-white rounded-xl hover:bg-primary transition-all duration-200 text-sm font-semibold shadow-sm shadow-accent/20 hover:shadow-md hover:shadow-accent/30 hover:-translate-y-0.5"
          >
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (empty) {
    return (
      <div className="min-h-[300px] flex flex-col items-center justify-center gap-4 p-8">
        <div className="w-16 h-16 rounded-2xl bg-neutral flex items-center justify-center">
          <Inbox size={28} className="text-on-neutral" />
        </div>
        <p className="text-sm text-on-neutral font-medium">{emptyMessage}</p>
      </div>
    );
  }

  return <>{children}</>;
}
