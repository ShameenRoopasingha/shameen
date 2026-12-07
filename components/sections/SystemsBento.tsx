"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Maximize2 } from "lucide-react";
import { useState } from "react";
import { SectionRail } from "@/components/ui/BlueprintShell";
import { TelemetryCard } from "@/components/ui/TelemetryCard";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { ProjectStatus, ProjectSystem } from "@/types/portfolio";

type FilterOption = "ALL" | ProjectStatus;

interface SystemsBentoProps {
  onSelectProject: (project: ProjectSystem) => void;
}

function getResponsiveColSpan(
  project: ProjectSystem,
  totalVisible: number
): string {
  if (totalVisible === 1) {
    return "md:col-span-6 lg:col-span-12";
  }
  if (totalVisible === 2) {
    return "md:col-span-3 lg:col-span-6";
  }
  if (totalVisible === 3) {
    if (project.featured) {
      return "md:col-span-6 lg:col-span-12";
    }
    return "md:col-span-3 lg:col-span-6";
  }
  // Balanced 4-item layout: Row 1 = 7 + 5, Row 2 = 6 + 6
  if (project.featured) {
    return "md:col-span-6 lg:col-span-7";
  }
  if (project.code === "SYS.02") {
    return "md:col-span-6 lg:col-span-5";
  }
  return "md:col-span-3 lg:col-span-6";
}

export function SystemsBento({ onSelectProject }: SystemsBentoProps) {
  const [filter, setFilter] = useState<FilterOption>("ALL");
  const { playClick } = useTelemetryAudio();

  const availableStatuses = Array.from(
    new Set(PORTFOLIO_DATA.projects.map((p) => p.status))
  );
  const filterOptions: FilterOption[] = ["ALL", ...availableStatuses];

  const visibleProjects =
    filter === "ALL"
      ? PORTFOLIO_DATA.projects
      : PORTFOLIO_DATA.projects.filter((project) => project.status === filter);

  return (
    <SectionRail
      id="systems"
      eyebrow="01 // SELECTED SYSTEMS"
      title="Production & Offline-First Architecture"
      description="Select any system module to inspect its problem statement, interactive SVG architecture schematic, and engineering trade-offs."
      rightSlot={
        <div
          role="tablist"
          aria-label="Filter systems by status"
          className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-1"
        >
          {filterOptions.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(option);
                  playClick();
                }}
                className={`min-h-[36px] rounded-md px-3 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                  active
                    ? "bg-[image:var(--grad-holo-foil)] font-semibold text-[#060608]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12">
        {visibleProjects.map((project, index) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.42,
              delay: index * 0.04,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`h-full ${getResponsiveColSpan(
              project,
              visibleProjects.length
            )}`}
          >
            <TelemetryCard className="h-full">
              {/* Top Bar (kept outside inspect button so external Live link never nests interactive tags) */}
              <div className="flex items-center justify-between gap-3 px-6 pt-6 sm:px-7 sm:pt-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs tracking-wider text-[var(--ink-muted)]">
                    {project.code}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--ink-secondary)]">
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${
                        project.status === "PRODUCTION"
                          ? "bg-[var(--holo-core)]"
                          : "bg-[var(--signal-warn)]"
                      }`}
                    />
                    {project.status}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playClick()}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-2.5 font-mono text-[11px] uppercase text-[var(--ink-primary)] transition-colors hover:border-[rgba(255,122,47,0.45)] hover:text-[var(--ink-accent)]"
                      aria-label={`Open ${project.title} live deployment`}
                    >
                      <span>LIVE</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      onSelectProject(project);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 font-mono text-[11px] uppercase text-[var(--ink-secondary)] transition-colors hover:border-[rgba(255,122,47,0.45)] hover:text-[var(--ink-primary)] cursor-pointer"
                    aria-label={`Inspect ${project.title} architecture`}
                  >
                    <span className="hidden sm:inline">INSPECT</span>
                    <Maximize2 className="h-3 w-3 text-[var(--ink-accent)]" strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* Clickable Card Body & Footer */}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onSelectProject(project);
                }}
                className="flex flex-1 flex-col justify-between px-6 pt-5 pb-6 text-left sm:px-7 sm:pb-7 cursor-pointer"
              >
                <div>
                  <h3 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {project.summary}
                  </p>

                  {/* Miniature Schematic Preview Bar on Flagship Card */}
                  {project.featured ? (
                    <div className="mt-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3.5 py-3">
                      <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                        <span>SYSTEM PIPELINE SCHEMATIC</span>
                        <span className="text-[var(--ink-accent)]">CLICK TO EXPAND</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[var(--ink-primary)]">
                        {project.nodes.map((node, nodeIdx) => (
                          <span
                            key={node.id}
                            className="inline-flex items-center gap-1.5"
                          >
                            <span className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2 py-1 text-[10px] tracking-wider">
                              {node.label}
                            </span>
                            {nodeIdx < project.nodes.length - 1 ? (
                              <span
                                aria-hidden="true"
                                className="text-[var(--ink-accent)]"
                              >
                                →
                              </span>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Footer Strip (1px top hairline, aligned bottom across all cards) */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                  <ul
                    className="flex flex-wrap gap-1.5"
                    aria-label="Primary tech stack"
                  >
                    {project.techStack.slice(0, 4).map((tech) => (
                      <li
                        key={tech}
                        className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2 py-1 font-mono text-[11px] text-[var(--ink-secondary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <span className="font-mono text-[11px] font-medium tracking-wider text-[var(--ink-accent)]">
                    {project.impactMetric}
                  </span>
                </div>
              </button>
            </TelemetryCard>
          </motion.div>
        ))}
      </div>
    </SectionRail>
  );
}
