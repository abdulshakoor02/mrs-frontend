interface StatCardProps {
  label: string;
  value: string | number;
  trend?: {
    value: string;
    positive: boolean;
  };
}

export default function StatCard({ label, value, trend }: StatCardProps) {
  return (
    <div className="bg-surface rounded-[10px] p-6 border border-border">
      <p className="text-xs font-semibold uppercase tracking-wider text-on-neutral mb-2">
        {label}
      </p>
      <p className="text-2xl font-bold text-on-surface">{value}</p>
      {trend && (
        <p className={`text-sm mt-1 ${trend.positive ? "text-success" : "text-danger"}`}>
          {trend.positive ? "↑" : "↓"} {trend.value}
        </p>
      )}
    </div>
  );
}
