"use client";

import { motion } from "framer-motion";
import { Command, Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { PortfolioData } from "@/types/portfolio";

const NAV_LINKS = [
  { id: "systems", label: "Systems" },
  { id: "capabilities", label: "Capabilities" },
  { id: "log", label: "Log" },
  { id: "contact", label: "Contact" },
] as const;

interface NavbarHudProps {
  identity: PortfolioData["identity"];
  onOpenPalette: () => void;
  onAudioToggleToast: (enabled: boolean) => void;
}

export function NavbarHud({
  identity,
  onOpenPalette,
  onAudioToggleToast,
}: NavbarHudProps) {
  const [activeId, setActiveId] = useState<string>("systems");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { enabled: audioEnabled, toggleAudio, playClick } = useTelemetryAudio();

  useEffect(() => {
    const sections = NAV_LINKS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    toggleAudio();
    onAudioToggleToast(next);
  };

  return (
    <header className="sticky top-4 z-40 mx-auto w-full max-w-[1200px] px-3 sm:px-5 lg:px-6">
      <nav
        aria-label="Primary Navigation"
        className="flex min-h-14 items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-hud)] px-3 py-1.5 backdrop-blur-[16px] shadow-[inset_0_1px_0_var(--border-specular)] sm:h-14 sm:px-4 sm:py-0"
      >
        {/* Left: Monogram Badge + 6px Pulsing Availability LED */}
        <a
          href="#top"
          onClick={() => playClick()}
          className="flex min-h-[44px] min-w-0 items-center gap-2.5 pr-1 sm:gap-3 sm:pr-2"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-2)] font-mono text-xs font-medium tracking-wider text-[var(--ink-primary)]">
            {identity.monogram}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-display text-[13px] font-semibold tracking-tight text-[var(--ink-primary)] sm:text-sm">
              {identity.name}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.08em] uppercase text-[var(--ink-secondary)]">
              <span className="signal-led inline-block shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">
                {identity.availability}
              </span>
              <span className="truncate lg:hidden">ONLINE · CMB</span>
            </span>
          </div>
        </a>

        {/* Center: 4 Scroll-Spy Links with Glowing 2px Orange Indicator */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={() => {
                    setActiveId(link.id);
                    playClick();
                  }}
                  className={`relative flex min-h-[44px] items-center px-3.5 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-[var(--ink-primary)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {link.label}
                  {isActive ? (
                    <motion.span
                      layoutId="hud-nav-indicator"
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      aria-hidden="true"
                      className="absolute right-3.5 bottom-1.5 left-3.5 h-[2px] rounded-full bg-[var(--holo-core)] shadow-[0_0_10px_rgba(255,77,0,0.8)]"
                    />
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right: Audio Toggle + Command Palette Trigger + Mobile Drawer Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAudio}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 font-mono text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[rgba(255,122,47,0.4)] hover:text-[var(--ink-primary)] cursor-pointer"
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? "Mute telemetry audio" : "Enable telemetry audio"}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
            )}
            <span className="hidden xl:inline">
              AUDIO: {audioEnabled ? "ON" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClick();
              onOpenPalette();
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-2)] px-3 font-mono text-xs text-[var(--ink-secondary)] transition-colors hover:border-[rgba(255,122,47,0.45)] hover:text-[var(--ink-primary)] cursor-pointer"
            aria-label="Open command palette"
          >
            <Command className="h-3.5 w-3.5 text-[var(--ink-accent)]" strokeWidth={1.5} />
            <span className="hidden sm:inline">CMD</span>
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-1.5 py-0.5 text-[11px] text-[var(--ink-primary)]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--ink-primary)] md:hidden cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="mt-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-hud)] p-3 backdrop-blur-[16px] md:hidden">
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={() => {
                      setActiveId(link.id);
                      setMobileOpen(false);
                      playClick();
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-sm font-medium ${
                      isActive
                        ? "border-l-2 border-[var(--holo-core)] bg-[var(--bg-surface-2)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span>{link.label}</span>
                    <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                      #{link.id}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </header>
  );
}
