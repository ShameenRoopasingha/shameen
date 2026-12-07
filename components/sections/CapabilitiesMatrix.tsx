"use client";

import { motion } from "framer-motion";
import { SectionRail } from "@/components/ui/BlueprintShell";
import type { CapabilityDomain } from "@/types/portfolio";

interface CapabilitiesMatrixProps {
  capabilities: CapabilityDomain[];
}

export function CapabilitiesMatrix({ capabilities }: CapabilitiesMatrixProps) {
  return (
    <SectionRail
      id="capabilities"
      eyebrow="02 // SYSTEM CAPABILITIES"
      title="Technical Architecture & Stack Matrix"
      description="Production engineering layers combining AI-native speed with strict OWASP boundaries, local-first persistence, and deterministic QA."
      rightSlot={
        <span className="font-mono text-xs tracking-wider uppercase text-[var(--ink-muted)]">
          {capabilities.length} CORE DOMAINS
        </span>
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] shadow-[inset_0_1px_0_var(--border-specular)] md:grid-cols-2 lg:grid-cols-4"
      >
        {capabilities.map((domain) => (
          <div
            key={domain.code}
            className="flex h-full flex-col justify-between bg-[var(--bg-surface-1)] p-6"
          >
            <div>
              <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--ink-accent)]">
                {domain.code}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                {domain.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {domain.focus}
              </p>
            </div>

            <ul className="mt-6 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-4">
              {domain.items.map((item) => (
                <li
                  key={item}
                  className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-primary)] transition-colors duration-200 hover:border-[rgba(255,122,47,0.5)]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </motion.div>
    </SectionRail>
  );
}
