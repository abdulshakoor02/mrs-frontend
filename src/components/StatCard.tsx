import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconBg?: string;
  iconColor?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
  delay?: number;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
  iconBg = "bg-accent-tint",
  iconColor = "text-accent",
  trend,
  delay = 0,
}: StatCardProps) {
  return (
    <div
      className="bg-surface rounded-lg p-5 border border-border hover:border-primary/20 transition-all duration-200 group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-md ${iconBg} flex items-center justify-center`}>
          <Icon size={18} className={iconColor} />
        </div>
        {trend && (
          <div
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
              trend.positive
                ? "bg-success-tint text-success-text"
                : "bg-danger-tint text-danger-text"
            }`}
          >
            {trend.positive ? (
              <TrendingUp size={10} />
            ) : (
              <TrendingDown size={10} />
            )}
            {trend.value}
          </div>
        )}
      </div>
      <p className="text-2xl font-semibold text-on-surface tracking-tight">{value}</p>
      <p className="text-sm text-on-neutral mt-1">{label}</p>
    </div>
  );
}
