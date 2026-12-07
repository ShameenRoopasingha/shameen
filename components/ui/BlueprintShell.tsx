import type { ReactNode } from "react";

interface BlueprintShellProps {
  children: ReactNode;
}

/**
 * Architectural Blueprint Shell:
 * - Subtle 24px blueprint dot matrix masked radially into #060608
 * - Anti-banding 2.5% SVG fractalNoise matte grain
 * - Centered 1200px frame bounded by continuous 1px vertical rails on desktop (lg:)
 */
export function BlueprintShell({ children }: BlueprintShellProps) {
  return (
    <div className="relative min-h-screen bg-[var(--bg-void)]">
      <div
        aria-hidden="true"
        className="blueprint-dot-matrix pointer-events-none fixed inset-0 z-0"
      />
      <div aria-hidden="true" className="matte-grain" />
      <div className="relative z-10 mx-auto w-full max-w-[1200px] border-x border-transparent lg:border-[var(--border-subtle)]">
        {children}
      </div>
    </div>
  );
}

interface SectionRailProps {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
}

function CrosshairTick({ positionClass }: { positionClass: string }) {
  return (
    <svg
      aria-hidden="true"
      width="9"
      height="9"
      viewBox="0 0 9 9"
      fill="none"
      className={`pointer-events-none absolute hidden text-[var(--ink-muted)] lg:block ${positionClass}`}
    >
      <path d="M4.5 0V9M0 4.5H9" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/**
 * Horizontal section divider with 9px hairline `+` crosshair markers
 * anchored at all four corners on desktop blueprint rails.
 */
export function SectionRail({
  id,
  eyebrow,
  title,
  description,
  rightSlot,
  children,
}: SectionRailProps) {
  return (
    <section
      id={id}
      className="relative scroll-mt-24 border-t border-[var(--border-subtle)] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
    >
      <CrosshairTick positionClass="-top-[5px] -left-[5px]" />
      <CrosshairTick positionClass="-top-[5px] -right-[5px]" />
      <CrosshairTick positionClass="-bottom-[5px] -left-[5px]" />
      <CrosshairTick positionClass="-bottom-[5px] -right-[5px]" />

      <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs tracking-[0.14em] uppercase text-[var(--ink-accent)]">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-3xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              {description}
            </p>
          ) : null}
        </div>

        {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
      </div>

      {children}
    </section>
  );
}
