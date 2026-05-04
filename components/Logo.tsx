"use client";

import LogoMark from "./LogoMark";
import { cn } from "@/lib/cn";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Hide wordmark (icon only) */
  iconOnly?: boolean;
  /** Anchor href · if omitted renders as div */
  href?: string;
  pulse?: boolean;
}

const SIZES = {
  sm: { mark: 26, text: "text-[0.78rem]", gap: "gap-2" },
  md: { mark: 34, text: "text-[1rem]", gap: "gap-2.5" },
  lg: { mark: 48, text: "text-[1.4rem]", gap: "gap-3" },
};

/**
 * Logo · Víctor-IA full lockup
 * Composition: obsidian sphere SVG mark + Fraunces italic wordmark
 *
 * Brand voice in the wordmark:
 *   - "Víctor" → italic Fraunces (luxury display)
 *   - "·" → mono separator (technical)
 *   - "IA" → italic Fraunces · ALL CAPS
 *
 * Use:
 *   <Logo size="sm" href="#hero" />        // header (sphere + wordmark)
 *   <Logo size="lg" iconOnly />            // sphere only, big
 *   <Logo size="md" href="/" pulse={false} /> // static for footers
 */
export default function Logo({
  size = "sm",
  className,
  iconOnly = false,
  href,
  pulse = true,
}: LogoProps) {
  const cfg = SIZES[size];

  const inner = (
    <>
      <LogoMark size={cfg.mark} pulse={pulse} />
      {!iconOnly && (
        <span
          className={cn(
            "font-serif italic font-normal text-bone tracking-[-0.01em] leading-none",
            cfg.text,
          )}
          style={{ fontVariationSettings: '"opsz" 96, "SOFT" 0' }}
        >
          Víctor<span className="text-cyan/70 font-mono not-italic mx-[0.1em] text-[0.6em] align-middle">·</span>
          <span className="text-bone">IA</span>
        </span>
      )}
    </>
  );

  const containerClass = cn(
    "group inline-flex items-center",
    cfg.gap,
    "select-none",
    className,
  );

  if (href) {
    return (
      <a href={href} className={containerClass} aria-label="Víctor-IA · home">
        {inner}
      </a>
    );
  }

  return <div className={containerClass}>{inner}</div>;
}
