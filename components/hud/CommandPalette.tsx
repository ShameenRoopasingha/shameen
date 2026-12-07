"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Command,
  Copy,
  CornerDownLeft,
  Cpu,
  Layers,
  Lock,
  Mail,
  Terminal,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { PortfolioData, ProjectSystem } from "@/types/portfolio";

interface CommandItem {
  id: string;
  group: "NAVIGATION" | "SYSTEMS" | "ACTIONS" | "LINKS";
  label: string;
  hint: string;
  run: () => void;
}

interface CommandPaletteProps {
  data: PortfolioData;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInspectProject: (project: ProjectSystem) => void;
  onCopyEmail: () => Promise<void>;
}

export function CommandPalette({
  data,
  open,
  onOpenChange,
  onInspectProject,
  onCopyEmail,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedLocal, setCopiedLocal] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { playClick } = useTelemetryAudio();

  const closePalette = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    onOpenChange(false);
  }, [onOpenChange]);

  const items = useMemo<CommandItem[]>(() => {
    const jumpTo = (id: string) => {
      playClick();
      closePalette();
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    const openExternal = (url: string) => {
      playClick();
      window.open(url, "_blank", "noopener,noreferrer");
      closePalette();
    };

    const list: CommandItem[] = [
      {
        id: "nav-systems",
        group: "NAVIGATION",
        label: "Jump to Selected Systems",
        hint: "01 // SYSTEMS",
        run: () => jumpTo("systems"),
      },
      {
        id: "nav-capabilities",
        group: "NAVIGATION",
        label: "Jump to System Capabilities Matrix",
        hint: "02 // CAPABILITIES",
        run: () => jumpTo("capabilities"),
      },
      {
        id: "nav-log",
        group: "NAVIGATION",
        label: "Jump to Operational Log",
        hint: "03 // LOG",
        run: () => jumpTo("log"),
      },
      {
        id: "nav-contact",
        group: "NAVIGATION",
        label: "Jump to Contact Console",
        hint: "04 // CONTACT",
        run: () => jumpTo("contact"),
      },
      {
        id: "nav-cms-admin",
        group: "NAVIGATION",
        label: "Open HELIOS-01 CMS Console",
        hint: "/admin",
        run: () => {
          playClick();
          closePalette();
          router.push("/admin");
        },
      },
      ...data.projects.map((project) => ({
        id: `inspect-${project.id}`,
        group: "SYSTEMS" as const,
        label: `Inspect ${project.title}`,
        hint: `${project.code} // ${project.status}`,
        run: () => {
          playClick();
          closePalette();
          onInspectProject(project);
        },
      })),
      {
        id: "act-copy-email",
        group: "ACTIONS",
        label: copiedLocal ? "Copied Email Address" : "Copy Contact Email",
        hint: data.contact.email,
        run: () => {
          void onCopyEmail();
          setCopiedLocal(true);
          window.setTimeout(() => {
            setCopiedLocal(false);
            closePalette();
          }, 550);
        },
      },
      {
        id: "act-send-email",
        group: "ACTIONS",
        label: "Compose Direct Email",
        hint: "mailto:",
        run: () => {
          playClick();
          window.location.href = `mailto:${data.contact.email}`;
          closePalette();
        },
      },
      {
        id: "link-github",
        group: "LINKS",
        label: `Open ${data.social.github.label} Profile`,
        hint: data.social.github.handle,
        run: () => openExternal(data.social.github.url),
      },
      {
        id: "link-linkedin",
        group: "LINKS",
        label: `Open ${data.social.linkedin.label} Profile`,
        hint: data.social.linkedin.handle,
        run: () => openExternal(data.social.linkedin.url),
      },
      {
        id: "link-bitgard",
        group: "LINKS",
        label: "Open bitgard.tech",
        hint: "bitgard.tech ↗",
        run: () => openExternal(data.contact.heroUrl),
      },
      {
        id: "link-vigil",
        group: "LINKS",
        label: "Open VIGIL Production SaaS",
        hint: "vigil.bitgard.tech ↗",
        run: () => openExternal(data.contact.liveFlagshipUrl),
      },
    ];

    if (data.contact.resumeUrl) {
      list.push({
        id: "link-resume",
        group: "LINKS",
        label: "Open Resume PDF",
        hint: "PDF ↗",
        run: () => openExternal(data.contact.resumeUrl),
      });
    }

    return list;
  }, [closePalette, copiedLocal, data, onCopyEmail, onInspectProject, playClick, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const clampedActiveIndex =
    filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          closePalette();
        } else {
          playClick();
          onOpenChange(true);
        }
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        closePalette();
      }
    };

    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, [open, onOpenChange, closePalette, playClick]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[clampedActiveIndex]?.run();
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="helios-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 sm:pt-28"
          onClick={closePalette}
          role="dialog"
          aria-modal="true"
          aria-label="HELIOS-01 Command Palette"
        >
          <motion.div
            key="helios-palette-dialog"
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-hud)] backdrop-blur-[16px] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
          >
            {/* Header Input */}
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <Terminal
                className="h-4 w-4 shrink-0 text-[var(--ink-accent)]"
                strokeWidth={1.5}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleListKeyDown}
                placeholder="Search sections, systems, CMS, or profile links..."
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                aria-label="Filter commands"
              />
              <button
                type="button"
                onClick={closePalette}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                aria-label="Close command palette"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Command List */}
            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center font-mono text-xs text-[var(--ink-muted)]">
                  NO MATCHING COMMANDS FOR &ldquo;{query}&rdquo;
                </div>
              ) : (
                <ul role="listbox" className="space-y-1">
                  {filtered.map((item, idx) => {
                    const isActive = idx === clampedActiveIndex;
                    return (
                      <li key={item.id} role="option" aria-selected={isActive}>
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.run}
                          className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            isActive
                              ? "border border-[rgba(255,122,47,0.34)] bg-[var(--bg-surface-2)] text-[var(--ink-primary)]"
                              : "border border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            {item.id === "nav-cms-admin" ? (
                              <Lock
                                className="h-4 w-4 shrink-0 text-[var(--ink-accent)]"
                                strokeWidth={1.5}
                              />
                            ) : item.group === "NAVIGATION" ? (
                              <Layers
                                className={`h-4 w-4 shrink-0 ${
                                  isActive
                                    ? "text-[var(--ink-accent)]"
                                    : "text-[var(--ink-muted)]"
                                }`}
                                strokeWidth={1.5}
                              />
                            ) : item.group === "SYSTEMS" ? (
                              <Cpu
                                className={`h-4 w-4 shrink-0 ${
                                  isActive
                                    ? "text-[var(--ink-accent)]"
                                    : "text-[var(--ink-muted)]"
                                }`}
                                strokeWidth={1.5}
                              />
                            ) : item.id === "act-copy-email" ? (
                              copiedLocal ? (
                                <Check
                                  className="h-4 w-4 shrink-0 text-[var(--signal-online)]"
                                  strokeWidth={1.5}
                                />
                              ) : (
                                <Copy
                                  className="h-4 w-4 shrink-0 text-[var(--ink-accent)]"
                                  strokeWidth={1.5}
                                />
                              )
                            ) : item.group === "ACTIONS" ? (
                              <Mail
                                className="h-4 w-4 shrink-0 text-[var(--ink-accent)]"
                                strokeWidth={1.5}
                              />
                            ) : (
                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 text-[var(--ink-accent)]"
                                strokeWidth={1.5}
                              />
                            )}
                            <span className="truncate text-sm font-medium">
                              {item.label}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-[var(--ink-muted)]">
                            {item.hint}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-4 py-2.5 font-mono text-[11px] text-[var(--ink-muted)]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-3 w-3" strokeWidth={1.5} />
                  Execute
                </span>
                <span>↑↓ Navigate</span>
              </div>
              <span className="inline-flex items-center gap-1">
                <Command className="h-3 w-3" strokeWidth={1.5} />K / ESC
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
