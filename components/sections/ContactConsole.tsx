"use client";

import { ArrowUpRight, Check, Copy, Cpu, Mail, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { SectionRail } from "@/components/ui/BlueprintShell";
import { HoloButton } from "@/components/ui/HoloButton";
import { TelemetryCard } from "@/components/ui/TelemetryCard";
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { PortfolioData } from "@/types/portfolio";

interface ContactConsoleProps {
  identity: PortfolioData["identity"];
  social: PortfolioData["social"];
  contact: PortfolioData["contact"];
  onCopyEmail: () => Promise<void>;
}

function LiveColomboClock({ timezone }: { timezone: string }) {
  const [timeString, setTimeString] = useState("--:--:--");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone || "Asia/Colombo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const update = () => setTimeString(formatter.format(new Date()));
    update();

    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [timezone]);

  return (
    <span className="telemetry-mono text-xs text-[var(--ink-secondary)]">
      CMB {timeString} UTC+5:30
    </span>
  );
}

export function ContactConsole({
  identity,
  social,
  contact,
  onCopyEmail,
}: ContactConsoleProps) {
  const [copied, setCopied] = useState(false);
  const { playClick } = useTelemetryAudio();

  const handleCopy = async () => {
    await onCopyEmail();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <>
      <SectionRail
        id="contact"
        eyebrow="04 // ESTABLISH LINK"
        title="Direct Communication Console"
        description="Seeking AI Native Intern Developer and full-cycle engineering roles contributing across development, QA, security hardening, and deployment from day one."
        rightSlot={
          <span className="telemetry-mono text-xs tracking-wider uppercase text-[var(--ink-muted)]">
            {identity.location} · UTC+5:30
          </span>
        }
      >
        <TelemetryCard className="p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left Info */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-2.5 py-1 telemetry-mono text-[11px] uppercase tracking-wider text-[var(--ink-secondary)]">
                <Cpu
                  className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                  strokeWidth={1.5}
                />
                <span>CHANNEL OPEN // READY FOR DEPLOYMENT</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-3xl">
                Initiate engineering transmission.
              </h3>

              <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                Copy my email address directly or connect on GitHub and LinkedIn to discuss AI-native software delivery, full-stack systems, or engineering roles.
              </p>

              <div className="mt-6 flex flex-col gap-2.5 telemetry-mono text-xs text-[var(--ink-secondary)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                <span className="inline-flex items-center gap-2">
                  <Mail
                    className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                    strokeWidth={1.5}
                  />
                  <span>{contact.email}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <Phone
                    className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                    strokeWidth={1.5}
                  />
                  <span>{contact.phone}</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin
                    className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                    strokeWidth={1.5}
                  />
                  <span>{identity.location}</span>
                </span>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex flex-col gap-3 lg:col-span-6 lg:items-end">
              <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2 lg:w-auto">
                <HoloButton
                  variant="holo"
                  onClick={handleCopy}
                  className="w-full"
                  aria-live="polite"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={1.5} />
                      <span className="telemetry-mono text-xs uppercase tracking-wider">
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
                  href={`mailto:${contact.email}`}
                  variant="matte"
                  onClick={() => playClick()}
                  className="w-full"
                >
                  <Mail className="h-4 w-4" strokeWidth={1.5} />
                  <span>Direct Email</span>
                </HoloButton>
              </div>

              <div className="flex w-full flex-wrap gap-2.5 lg:justify-end">
                <HoloButton
                  href={social.github.url}
                  external
                  variant="matte"
                  onClick={() => playClick()}
                  aria-label={`Open ${social.github.label} profile (${social.github.handle})`}
                  className="telemetry-mono !px-3.5 text-xs"
                >
                  <GithubIcon strokeWidth={1.5} className="h-4 w-4" />
                  <span>{social.github.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                    strokeWidth={1.5}
                  />
                </HoloButton>

                <HoloButton
                  href={social.linkedin.url}
                  external
                  variant="matte"
                  onClick={() => playClick()}
                  aria-label={`Open ${social.linkedin.label} profile (${social.linkedin.handle})`}
                  className="telemetry-mono !px-3.5 text-xs"
                >
                  <LinkedinIcon strokeWidth={1.5} className="h-4 w-4" />
                  <span>{social.linkedin.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                    strokeWidth={1.5}
                  />
                </HoloButton>

                <HoloButton
                  href={contact.heroUrl}
                  external
                  variant="matte"
                  onClick={() => playClick()}
                  aria-label="Open bitgard.tech"
                  className="telemetry-mono !px-3.5 text-xs"
                >
                  <span>bitgard.tech</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                    strokeWidth={1.5}
                  />
                </HoloButton>

                {contact.resumeUrl ? (
                  <HoloButton
                    href={contact.resumeUrl}
                    external
                    variant="matte"
                    onClick={() => playClick()}
                    aria-label="Open Resume PDF"
                    className="telemetry-mono !px-3.5 text-xs"
                  >
                    <span>Resume PDF</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[var(--ink-accent)]"
                      strokeWidth={1.5}
                    />
                  </HoloButton>
                ) : null}
              </div>
            </div>
          </div>
        </TelemetryCard>
      </SectionRail>

      {/* Minimal Footer */}
      <footer className="relative border-t border-[var(--border-subtle)] px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="telemetry-mono text-xs text-[var(--ink-muted)]">
              © 2026 {identity.name.toUpperCase()}
            </p>

            <div className="flex items-center gap-4">
              <a
                href={social.github.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                aria-label={`Open ${social.github.label} profile (${social.github.handle})`}
                className="telemetry-mono inline-flex min-h-[44px] items-center gap-1 text-xs uppercase tracking-wider text-[var(--ink-muted)] transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[var(--ink-accent)]"
              >
                <span>GITHUB</span>
                <span aria-hidden="true">↗</span>
              </a>

              <a
                href={social.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                aria-label={`Open ${social.linkedin.label} profile (${social.linkedin.handle})`}
                className="telemetry-mono inline-flex min-h-[44px] items-center gap-1 text-xs uppercase tracking-wider text-[var(--ink-muted)] transition-colors duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[var(--ink-accent)]"
              >
                <span>LINKEDIN</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <LiveColomboClock timezone={identity.timezone} />
            <span className="telemetry-mono text-[11px] tracking-[0.14em] uppercase text-[var(--ink-muted)]">
              HELIOS-01 // BUILD v2.0
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
