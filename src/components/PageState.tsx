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
      <div className="min-h-[360px] flex flex-col items-center justify-center gap-4">
        <Loader2 size={28} className="text-primary animate-spin" />
        <p className="text-sm text-on-neutral">Loading data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[360px] flex flex-col items-center justify-center gap-4 p-8">
        <div className="w-14 h-14 rounded-lg bg-danger-tint flex items-center justify-center">
          <AlertCircle size={24} className="text-danger" />
        </div>
        <p className="text-sm text-on-neutral text-center max-w-md">{error}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-5 py-2.5 bg-primary text-white rounded-md hover:bg-[#0A5A4E] transition-colors text-sm font-medium"
          >
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (empty) {
    return (
      <div className="min-h-[280px] flex flex-col items-center justify-center gap-4 p-8">
        <div className="w-14 h-14 rounded-lg bg-neutral flex items-center justify-center">
          <Inbox size={24} className="text-on-neutral" />
        </div>
        <p className="text-sm text-on-neutral">{emptyMessage}</p>
      </div>
    );
  }

  return <>{children}</>;
}
