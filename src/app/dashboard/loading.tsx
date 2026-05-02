export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-neutral flex">
      {/* Sidebar skeleton */}
      <div className="w-[260px] min-h-screen bg-primary fixed left-0 top-0 animate-pulse" />
      <div className="flex-1 ml-[260px]">
        {/* Topbar skeleton */}
        <div className="h-16 bg-surface border-b border-border animate-pulse" />
        {/* Content skeleton */}
        <main className="p-6 max-w-[1440px]">
          <div className="h-8 w-48 bg-gray-200 rounded mb-6 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-surface rounded-[10px] p-6 border border-border animate-pulse">
                <div className="h-3 w-24 bg-gray-200 rounded mb-3" />
                <div className="h-8 w-16 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
          <div className="bg-surface rounded-[10px] border border-border p-6 animate-pulse">
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded w-full" />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
