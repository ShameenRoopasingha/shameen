"use client";

import { motion } from "framer-motion";
import { SectionRail } from "@/components/ui/BlueprintShell";
import type { OperationalLogItem } from "@/types/portfolio";

interface OperationalLogProps {
  operationalLog: OperationalLogItem[];
}

export function OperationalLog({ operationalLog }: OperationalLogProps) {
  return (
    <SectionRail
      id="log"
      eyebrow="03 // OPERATIONAL LOG"
      title="Engineering Timeline & Academic Track"
      description="Chronological record of shipped production systems, R&D hardware-interface work, and Applied AI computer science studies."
      rightSlot={
        <span className="font-mono text-xs tracking-wider uppercase text-[var(--ink-muted)]">
          2021 — PRESENT
        </span>
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] shadow-[inset_0_1px_0_var(--border-specular)]"
      >
        {operationalLog.map((entry) => (
          <article
            key={`${entry.period}-${entry.organization}`}
            className="grid grid-cols-1 gap-4 px-5 py-6 transition-colors duration-200 hover:bg-[#10131A] sm:px-7 lg:grid-cols-12 lg:gap-6"
          >
            {/* Period */}
            <div className="lg:col-span-3">
              <p className="font-mono text-xs tracking-wider text-[var(--ink-accent)]">
                {entry.period}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                {entry.location}
              </p>
            </div>

            {/* Role & Organization */}
            <div className="lg:col-span-4">
              <h3 className="font-display text-base font-semibold tracking-tight text-[var(--ink-primary)]">
                {entry.role}
              </h3>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                {entry.organization}
              </p>
            </div>

            {/* Outcomes + Stack Tags */}
            <div className="space-y-3 lg:col-span-5">
              <ul className="space-y-2">
                {entry.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--holo-core)]"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>

              <ul className="flex flex-wrap gap-1.5 pt-1">
                {entry.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </motion.div>
    </SectionRail>
  );
}
