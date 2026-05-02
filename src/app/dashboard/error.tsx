"use client";

import { useEffect } from "react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral">
      <div className="bg-surface rounded-[10px] shadow-lg p-8 max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-danger-tint flex items-center justify-center mx-auto mb-4">
          <span className="text-danger text-2xl font-bold">!</span>
        </div>
        <h2 className="text-xl font-semibold text-on-surface mb-2">Something went wrong</h2>
        <p className="text-on-neutral text-sm mb-6">
          {error.message || "An unexpected error occurred."}
        </p>
        <button
          onClick={reset}
          className="px-6 py-2.5 bg-accent text-accent-foreground rounded-[6px] hover:bg-primary transition-colors text-sm font-medium"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
