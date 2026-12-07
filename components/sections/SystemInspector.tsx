"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Cpu, Layers, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { DecryptedText } from "@/components/ui/DecryptedText";
import { HoloButton } from "@/components/ui/HoloButton";
import { InspectorDotGrid } from "@/components/ui/InspectorDotGrid";
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { ArchitectureNode, ProjectSystem } from "@/types/portfolio";

interface SystemInspectorProps {
  project: ProjectSystem | null;
  onClose: () => void;
}

function getLayerTag(layer: ArchitectureNode["layer"]): string {
  switch (layer) {
    case "client":
      return "CLIENT";
    case "core":
      return "CORE";
    case "data":
      return "DATA";
    case "ai":
      return "ENGINE";
  }
}

function ArchitectureSvgFlow({ nodes }: { nodes: ArchitectureNode[] }) {
  const prefersReducedMotion = useReducedMotion();
  const nodeWidth = 136;
  const nodeHeight = 72;
  const gap = 36;
  const startX = 16;
  const totalWidth =
    startX * 2 + nodes.length * nodeWidth + Math.max(0, nodes.length - 1) * gap;
  const svgHeight = 124;
  const centerY = svgHeight / 2;

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-3 sm:p-4">
      <svg
        viewBox={`0 0 ${totalWidth} ${svgHeight}`}
        className="h-auto min-w-[560px] w-full"
        role="img"
        aria-label="System architecture flow diagram"
      >
        <defs>
          <linearGradient id="helios-flow-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,77,0,0.45)" />
            <stop offset="50%" stopColor="rgba(255,209,102,0.85)" />
            <stop offset="100%" stopColor="rgba(255,42,109,0.35)" />
          </linearGradient>
        </defs>

        {/* Connectors & Animated Signal Pulse */}
        {nodes.map((node, idx) => {
          if (idx >= nodes.length - 1) return null;
          const x1 = startX + idx * (nodeWidth + gap) + nodeWidth;
          const x2 = x1 + gap;
          const pathD = `M ${x1} ${centerY} L ${x2} ${centerY}`;

          return (
            <g key={`edge-${node.id}`}>
              <path
                d={pathD}
                stroke="rgba(255, 255, 255, 0.14)"
                strokeWidth="1"
                fill="none"
              />
              <path
                d={pathD}
                stroke="url(#helios-flow-line)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                fill="none"
              />
              {!prefersReducedMotion ? (
                <circle r="2.5" fill="#FF7A2F">
                  <animateMotion
                    dur="1.8s"
                    repeatCount="indefinite"
                    begin={`${idx * 0.35}s`}
                    path={pathD}
                  />
                </circle>
              ) : null}
            </g>
          );
        })}

        {/* Architecture Nodes */}
        {nodes.map((node, idx) => {
          const x = startX + idx * (nodeWidth + gap);
          const y = centerY - nodeHeight / 2;
          return (
            <g key={node.id} transform={`translate(${x}, ${y})`}>
              <rect
                width={nodeWidth}
                height={nodeHeight}
                rx="8"
                fill="#0D0F14"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />
              <line
                x1="1"
                y1="1"
                x2={nodeWidth - 1}
                y2="1"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
              />
              <text
                x="12"
                y="20"
                fill="#FF7A2F"
                fontSize="9"
                fontFamily="var(--font-jetbrains-mono), monospace"
                letterSpacing="1.2"
              >
                {getLayerTag(node.layer)}
              </text>
              <text
                x="12"
                y="40"
                fill="#F3F4F6"
                fontSize="12"
                fontWeight="600"
                fontFamily="var(--font-space-grotesk), sans-serif"
              >
                {node.label}
              </text>
              <text
                x="12"
                y="57"
                fill="#9499A8"
                fontSize="9.5"
                fontFamily="var(--font-jetbrains-mono), monospace"
              >
                {node.sublabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function SystemInspector({ project, onClose }: SystemInspectorProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const { playClick } = useTelemetryAudio();

  useEffect(() => {
    if (!project) return;

    const previousFocused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocused?.focus?.();
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="inspector-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspector-title"
        >
          {/* Quiet Left Ambient Stage (click anywhere here still dismisses drawer) */}
          <div
            aria-hidden="true"
            className="relative hidden flex-1 select-none lg:block"
          >
            <InspectorDotGrid />

            <div className="pointer-events-none absolute top-7 left-8 flex items-center gap-2 text-[var(--ink-muted)] opacity-60">
              <span className="telemetry-mono text-xs">+</span>
              <span className="telemetry-mono text-[10px] tracking-[0.16em] uppercase">
                HELIOS-01 // STAGE
              </span>
            </div>

            <div className="pointer-events-none absolute bottom-7 left-8 space-y-1">
              <p className="telemetry-mono text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
                <DecryptedText
                  text={`${project.code} // INSPECTING · ${project.status}`}
                />
              </p>
              <p className="telemetry-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink-muted)] opacity-65">
                CLICK BACKDROP OR PRESS ESC TO RETURN
              </p>
            </div>
          </div>

          <motion.aside
            key={project.id}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[var(--border-strong)] bg-[var(--bg-surface-1)] shadow-[inset_1px_0_0_var(--border-specular)]"
          >
            {/* Drawer Header */}
            <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-hud)] px-6 py-5 backdrop-blur-[16px]">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs tracking-wider text-[var(--ink-accent)]">
                    {project.code}
                  </span>
                  <span className="rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] uppercase text-[var(--ink-secondary)]">
                    {project.status}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                    {project.impactMetric}
                  </span>
                </div>
                <h2
                  id="inspector-title"
                  className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
                >
                  {project.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  {project.tagline}
                </p>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  playClick();
                  onClose();
                }}
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-2)] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] cursor-pointer"
                aria-label="Close system inspector"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 space-y-7 px-6 py-6 sm:px-7">
              {/* Action Buttons if URLs exist */}
              {(project.liveUrl || project.repoUrl) ? (
                <div className="flex flex-wrap gap-3">
                  {project.liveUrl ? (
                    <HoloButton
                      href={project.liveUrl}
                      external
                      variant="holo"
                      onClick={() => playClick()}
                    >
                      <span>Open Live System</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </HoloButton>
                  ) : null}
                  {project.repoUrl ? (
                    <HoloButton
                      href={project.repoUrl}
                      external
                      variant="matte"
                      onClick={() => playClick()}
                    >
                      <span>Inspect Repository</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
                    </HoloButton>
                  ) : null}
                </div>
              ) : null}

              {/* 01 // Problem Statement */}
              <section>
                <h3 className="flex items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[var(--ink-accent)]">
                  <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>01 // Problem Statement</span>
                </h3>
                <p className="mt-2.5 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {project.problem}
                </p>
              </section>

              {/* 02 // System Architecture Diagram */}
              <section>
                <h3 className="flex items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[var(--ink-accent)]">
                  <Cpu className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>02 // System Architecture Diagram</span>
                </h3>
                <p className="mt-2.5 mb-4 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {project.architecture}
                </p>
                <ArchitectureSvgFlow nodes={project.nodes} />
              </section>

              {/* 03 // Key Engineering Decisions */}
              <section>
                <h3 className="flex items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[var(--ink-accent)]">
                  <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>03 // Key Engineering Decisions</span>
                </h3>
                <ul className="mt-3 space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-void)] p-4">
                  {project.decisions.map((decision) => (
                    <li
                      key={decision}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--holo-core)]"
                      />
                      <span>{decision}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 04 // Full Tech Stack */}
              <section>
                <h3 className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                  04 // Complete Module Stack
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {project.fullTechStack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-1 font-mono text-xs text-[var(--ink-primary)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
