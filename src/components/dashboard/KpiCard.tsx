"use client";

import { motion } from "motion/react";
import NumberFlow, { type NumberFlowElement } from "@number-flow/react";
import { type LucideIcon } from "lucide-react";
import { useEffect, useRef } from "react";

interface KpiCardProps {
  label: string;
  value: number;
  hint?: string;
  icon: LucideIcon;
  tone?: "forest" | "paper" | "alert";
  prefix?: string;
  suffix?: string;
  index?: number;
  href?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Glass Studio KPI card.
 * - Forest tone: dark gradient #14574a → #1f7562 with light gradient numerals.
 * - Paper tone: liquid glass, 28px radius, inset white highlight + specular sheen.
 * - Alert tone: glass with a coral hairline border for items needing attention.
 *
 * NumberFlow renders its digits inside a shadow root, so a `background-clip:
 * text` gradient on the wrapper cannot reach the glyphs. We inject a tiny
 * stylesheet into the (open) shadow root that paints the animated digits with
 * the gradient; the wrapper keeps an opaque fallback color so the value is
 * still readable if the injection is skipped. Prefix/suffix symbols use the
 * wrapper color, digits use the gradient.
 */
export default function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "paper",
  prefix,
  suffix,
  index = 0,
  href,
}: KpiCardProps) {
  const safe = Number.isFinite(value) ? value : 0;
  const Wrapper = href ? motion.a : motion.div;
  const forest = tone === "forest";
  const alert = tone === "alert";
  const numberRef = useRef<NumberFlowElement | null>(null);

  // Paint NumberFlow's shadow-root digits with the Glass Studio numeral gradient.
  useEffect(() => {
    const host = numberRef.current;
    if (!host) return;
    const gradient = forest
      ? "linear-gradient(180deg, #f4fbf7, #c9eadc)"
      : "linear-gradient(180deg, #0f3b32, #2d7c67)";

    const paint = () => {
      const shadow = host.shadowRoot;
      if (!shadow) return;
      let style = shadow.querySelector<HTMLStyleElement>("style[data-kpi-gradient]");
      if (!style) {
        style = document.createElement("style");
        style.setAttribute("data-kpi-gradient", "");
        shadow.appendChild(style);
      }
      style.textContent =
        `.digit__num{background-image:${gradient};background-clip:text;` +
        `-webkit-background-clip:text;-webkit-text-fill-color:transparent;color:transparent}`;
    };

    paint();
    // NumberFlow creates the shadow root lazily and may rebuild its style node,
    // so retry for a few frames and watch for changes.
    let frames = 0;
    let raf = 0;
    const retry = () => {
      paint();
      if (!host.shadowRoot && frames++ < 20) raf = requestAnimationFrame(retry);
    };
    if (!host.shadowRoot) raf = requestAnimationFrame(retry);

    const observer = new MutationObserver(paint);
    if (host.shadowRoot) observer.observe(host.shadowRoot, { childList: true });
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [forest]);

  return (
    <Wrapper
      {...(href ? { href } : {})}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: EASE }}
      whileHover={{ y: -4 }}
      className={`group relative block overflow-hidden rounded-[28px] border p-5 transition-[box-shadow,border-color] duration-300 ${
        forest
          ? "border-transparent bg-[linear-gradient(150deg,#14574a,#1f7562)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_24px_44px_-22px_rgba(10,50,42,0.6)]"
          : alert
          ? "border-[rgba(217,120,72,0.35)] bg-white/62 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.5] hover:border-[rgba(217,120,72,0.55)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_44px_-22px_rgba(13,46,36,0.38)]"
          : "border-white/62 bg-white/62 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_26px_-18px_rgba(13,46,36,0.3)] backdrop-blur-[22px] backdrop-saturate-[1.5] hover:border-white/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_44px_-22px_rgba(13,46,36,0.38)]"
      }`}
    >
      {/* Specular sheen: diagonal white gradient that catches the light. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(135deg,rgba(255,255,255,0.55),transparent_38%)] opacity-70"
      />
      {/* Soft accent bloom that scales on hover, kept behind the content. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full blur-2xl transition-transform duration-500 group-hover:scale-125 ${
          forest ? "bg-white/10" : alert ? "bg-coral-tint/80" : "bg-accent-tint/70"
        }`}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <span
          className={`grid h-9 w-9 flex-shrink-0 place-items-center rounded-full ${
            forest
              ? "bg-white/16 text-[#f0fbf6] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
              : alert
              ? "bg-coral-tint text-coral-text shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
              : "bg-white/55 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]"
          }`}
        >
          <Icon size={17} aria-hidden />
        </span>
        {hint && (
          <span
            className={`hidden max-w-[62%] truncate rounded-full px-2.5 py-1 text-[10.5px] font-semibold sm:inline-block ${
              forest
                ? "bg-white/16 text-primary-foreground/85"
                : alert
                ? "bg-coral-tint text-coral-text"
                : "bg-white/55 text-on-neutral"
            }`}
            title={hint}
          >
            {hint}
          </span>
        )}
      </div>

      <p
        className={`relative z-10 mt-4 font-display text-[36px] font-bold leading-none tracking-[-0.035em] tabular-nums ${
          forest ? "text-[#f4fbf7]" : "text-[#0f3b32]"
        }`}
      >
        <NumberFlow
          ref={numberRef}
          value={safe}
          locales="en-US"
          prefix={prefix}
          suffix={suffix}
          format={{ maximumFractionDigits: 2 }}
        />
      </p>
      <p
        className={`relative z-10 mt-2 text-[12.5px] ${
          forest ? "text-primary-foreground/72" : "text-on-neutral"
        }`}
      >
        {label}
      </p>
    </Wrapper>
  );
}
