"use client";

import { ArrowDownRight, ArrowUpRight, Check, Copy, Terminal } from "lucide-react";
import { useState } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { HoloButton } from "@/components/ui/HoloButton";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { TelemetryTabContent } from "@/types/portfolio";

interface HeroTelemetryProps {
  onCopyEmail: () => Promise<void>;
}

export function HeroTelemetry({ onCopyEmail }: HeroTelemetryProps) {
  const { identity, social, contact, heroHighlights, heroTelemetryTabs } =
    PORTFOLIO_DATA;
  const [activeTab, setActiveTab] =
    useState<TelemetryTabContent["id"]>("STATUS");
  const [copied, setCopied] = useState(false);
  const { playClick } = useTelemetryAudio();

  const currentTab =
    heroTelemetryTabs.find((tab) => tab.id === activeTab) ??
    heroTelemetryTabs[0];

  const handleCopyClick = async () => {
    await onCopyEmail();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="relative overflow-hidden px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-20 lg:px-10 lg:pt-20 lg:pb-24">
      {/* Subtle Optical Hero Bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--grad-hero-bloom)" }}
      />

      {/* Desktop 12-Column Split (7 Left / 5 Right) */}
      <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* Left Column */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-3 py-1.5 shadow-[inset_0_1px_0_var(--border-specular)]">
            <Terminal
              className="h-3.5 w-3.5 text-[var(--ink-accent)]"
              strokeWidth={1.5}
            />
            <span className="font-mono text-xs tracking-[0.12em] uppercase text-[var(--ink-accent)]">
              {identity.eyebrow}
            </span>
          </div>

          <h1
            className="mt-6 font-display font-semibold tracking-[-0.04em] text-[var(--ink-primary)] text-balance"
            style={{
              fontSize: "clamp(2.75rem, 5.5vw, 4.75rem)",
              lineHeight: 1.02,
            }}
          >
            {identity.headlinePrefix}
            <span className="bg-[image:var(--grad-holo-foil)] bg-clip-text text-transparent">
              {identity.headlineAccent}
            </span>
            {identity.headlineSuffix}
          </h1>

          <p className="mt-6 max-w-[54ch] text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg text-pretty">
            {identity.bio}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <HoloButton
              href="#systems"
              variant="holo"
              onClick={() => playClick()}
            >
              <span>Inspect Systems</span>
              <ArrowDownRight className="h-4 w-4" strokeWidth={1.5} />
            </HoloButton>

            <HoloButton
              variant="matte"
              onClick={handleCopyClick}
              aria-live="polite"
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 text-[var(--signal-online)]"
                    strokeWidth={1.5}
                  />
                  <span className="font-mono text-xs tracking-wider uppercase">
                    Email Copied
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" strokeWidth={1.5} />
                  <span>Copy Email</span>
                </>
              )}
            </HoloButton>

            <HoloButton
              href={contact.heroUrl}
              external
              variant="matte"
              onClick={() => playClick()}
              className="font-mono text-xs tracking-wider"
            >
              <span>bitgard.tech</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                strokeWidth={1.5}
              />
            </HoloButton>

            {/* Compact Matte Social Icon Buttons */}
            <div className="flex items-center gap-2">
              <a
                href={social.github.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                aria-label={`Open ${social.github.label} profile (${social.github.handle})`}
                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--ink-secondary)] shadow-[inset_0_1px_0_var(--border-specular)] transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[rgba(255,77,0,0.55)] hover:text-[var(--ink-primary)]"
              >
                <GithubIcon strokeWidth={1.5} className="h-[18px] w-[18px]" />
              </a>

              <a
                href={social.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                aria-label={`Open ${social.linkedin.label} profile (${social.linkedin.handle})`}
                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--ink-secondary)] shadow-[inset_0_1px_0_var(--border-specular)] transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[rgba(255,77,0,0.55)] hover:text-[var(--ink-primary)]"
              >
                <LinkedinIcon strokeWidth={1.5} className="h-[18px] w-[18px]" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Telemetry Console */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] shadow-[inset_0_1px_0_var(--border-specular)]">
            {/* Console Header + Interactive Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[#0A0C10] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[var(--holo-core)]"
                />
                <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
                  TELEMETRY // LIVE
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Hero Telemetry Mode"
                className="flex items-center gap-1"
              >
                {heroTelemetryTabs.map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveTab(tab.id);
                        playClick();
                      }}
                      className={`min-h-[32px] rounded px-2.5 font-mono text-[10px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                        selected
                          ? "bg-[image:var(--grad-holo-foil)] font-semibold text-[#060608]"
                          : "bg-[var(--bg-surface-2)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Structured Readout Lines */}
            <div
              role="tabpanel"
              aria-label={`${currentTab.label} Telemetry Readout`}
              className="space-y-3 p-4 sm:p-5"
            >
              {currentTab.lines.map((line) => (
                <div
                  key={line.key}
                  className="flex flex-col gap-0.5 border-b border-[var(--border-subtle)] pb-2.5 last:border-b-0 last:pb-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <span className="shrink-0 font-mono text-[11px] tracking-[0.08em] uppercase text-[var(--ink-muted)]">
                    {line.key}
                  </span>
                  <span
                    className={`font-mono text-xs sm:text-right ${
                      line.accent
                        ? "text-[var(--ink-accent)]"
                        : "text-[var(--ink-primary)]"
                    }`}
                  >
                    {line.value}
                  </span>
                </div>
              ))}

              <div className="flex items-center gap-2 pt-2 font-mono text-[11px] text-[var(--ink-muted)]">
                <span className="text-[var(--ink-accent)]">&gt;</span>
                <span>READY FOR INSPECTION</span>
                <span
                  aria-hidden="true"
                  className="telemetry-cursor inline-block h-3.5 w-2 bg-[var(--ink-accent)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3-Cell Telemetry Strip */}
      <div className="relative z-10 mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] shadow-[inset_0_1px_0_var(--border-specular)] md:grid-cols-3">
        {heroHighlights.map((item) => (
          <div
            key={item.code}
            className="bg-[var(--bg-surface-1)] px-5 py-4 sm:px-6 sm:py-5"
          >
            <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[var(--ink-muted)]">
              {item.code}
            </p>
            <p className="mt-1.5 font-display text-base font-semibold tracking-tight text-[var(--ink-primary)] tabular-nums sm:text-lg">
              {item.value}
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
