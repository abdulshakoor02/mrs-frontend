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
      className="bg-surface rounded-2xl p-5 border border-border/60 shadow-sm shadow-black/[0.02] hover:shadow-md hover:shadow-black/[0.04] hover:-translate-y-0.5 transition-all duration-300 group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
          <Icon size={20} className={iconColor} />
        </div>
        {trend && (
          <div
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${
              trend.positive
                ? "bg-success-tint text-success-text"
                : "bg-danger-tint text-danger-text"
            }`}
          >
            {trend.positive ? (
              <TrendingUp size={12} />
            ) : (
              <TrendingDown size={12} />
            )}
            {trend.value}
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-on-surface tracking-tight">{value}</p>
      <p className="text-sm text-on-neutral mt-1 font-medium">{label}</p>
    </div>
  );
}
