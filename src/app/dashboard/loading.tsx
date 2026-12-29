const SKELETON_STYLES = `
@keyframes mrs-skeleton-shimmer {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}
.mrs-skeleton {
  position: relative;
  overflow: hidden;
  background-color: var(--color-border-light);
}
.mrs-skeleton::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background-image: linear-gradient(90deg, transparent, var(--glass-highlight), transparent);
  animation: mrs-skeleton-shimmer 1.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
`;

export default function DashboardLoading() {
  return (
    <>
      <style>{SKELETON_STYLES}</style>
      <div role="status" aria-live="polite" className="min-h-[60vh]">
        <span className="sr-only">Loading dashboard...</span>

        {/* Page heading */}
        <div className="mb-8">
          <div className="mrs-skeleton h-8 w-48 rounded-lg" />
          <div className="mrs-skeleton mt-3 h-4 w-64 rounded-full" />
        </div>

        {/* Stat cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div className="mrs-skeleton h-3 w-24 rounded-full" />
                <div className="mrs-skeleton h-8 w-8 flex-shrink-0 rounded-xl" />
              </div>
              <div className="mrs-skeleton mt-4 h-8 w-16 rounded-lg" />
            </div>
          ))}
        </div>

        {/* Content panel */}
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-card">
          <div className="mrs-skeleton mb-5 h-4 w-40 rounded-full" />
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="mrs-skeleton h-4 rounded-full" style={{ width: `${100 - i * 12}%` }} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
