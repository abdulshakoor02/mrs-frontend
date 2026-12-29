interface DashboardHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Glass Studio page header: accent dot + uppercase eyebrow, Manrope display
 * title in ink with an accent dot, muted subtitle capped at ~62ch.
 */
export default function DashboardHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: DashboardHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-on-neutral">
          <span
            aria-hidden
            className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_0_3px_rgba(31,110,92,0.12)]"
          />
          {eyebrow}
        </p>
        <h1 className="font-display mt-2 text-[32px] font-bold leading-[1.08] tracking-[-0.035em] text-on-surface md:text-[40px]">
          {title}
          <span className="text-accent">.</span>
        </h1>
        <p className="mt-2.5 max-w-[62ch] text-[13.5px] leading-relaxed text-on-neutral">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
