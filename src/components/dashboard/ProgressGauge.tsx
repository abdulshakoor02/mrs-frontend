"use client";

interface ProgressGaugeProps {
  value: number;
  total: number;
  label: string;
}

/**
 * Glass Studio day-progress gauge: 148px conic ring (#14574a over a soft
 * forest track) with a fine tick ring around the outside. Styles are inline
 * so the component stays self-contained (no globals.css edits).
 */
export default function ProgressGauge({ value, total, label }: ProgressGaugeProps) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  const ring = `conic-gradient(#14574a ${pct}%, rgba(20,87,74,0.1) 0)`;

  return (
    <div
      role="img"
      aria-label={`${value} of ${total} ${label} (${pct}%)`}
      className="relative grid h-[148px] w-[148px] flex-shrink-0 place-items-center rounded-full"
    >
      {/* Tick ring: fine radial marks just outside the progress ring. */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-2 rounded-full opacity-80"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgba(20,58,49,0.32) 0deg 0.8deg, transparent 0.8deg 4deg)",
          WebkitMask:
            "radial-gradient(circle, transparent 0 62%, #000 63% 68%, transparent 69%)",
          mask: "radial-gradient(circle, transparent 0 62%, #000 63% 68%, transparent 69%)",
        }}
      />
      {/* Progress ring: masked conic fill so only the annulus is painted. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background: ring,
          WebkitMask: "radial-gradient(circle, transparent 0 64%, #000 65%)",
          mask: "radial-gradient(circle, transparent 0 64%, #000 65%)",
          filter: "drop-shadow(0 6px 10px rgba(20,87,74,0.25))",
        }}
      />
      <div className="relative z-10 flex flex-col items-center leading-none">
        <span className="font-display text-[32px] font-extrabold tracking-[-0.035em] text-on-surface">
          {value}
          <span className="text-[14px] font-medium tracking-normal text-on-neutral">/{total}</span>
        </span>
        <span className="mt-2 text-[10.5px] text-on-neutral">{label}</span>
      </div>
    </div>
  );
}
