"use client";

import { useCallback, useRef, useState } from "react";
import { CommandPalette } from "@/components/hud/CommandPalette";
import { NavbarHud } from "@/components/hud/NavbarHud";
import { CapabilitiesMatrix } from "@/components/sections/CapabilitiesMatrix";
import { ContactConsole } from "@/components/sections/ContactConsole";
import { HeroTelemetry } from "@/components/sections/HeroTelemetry";
import { OperationalLog } from "@/components/sections/OperationalLog";
import { SystemInspector } from "@/components/sections/SystemInspector";
import { SystemsBento } from "@/components/sections/SystemsBento";
import { ToastSignal, type ToastPayload } from "@/components/ui/ToastSignal";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { ProjectSystem } from "@/types/portfolio";

export function PortfolioWorkspace() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [inspectedProject, setInspectedProject] =
    useState<ProjectSystem | null>(null);
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const { playClick } = useTelemetryAudio();

  const showToast = useCallback((title: string, detail?: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), title, detail });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const handleCopyEmail = useCallback(async () => {
    playClick();
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.contact.email);
      showToast("EMAIL COPIED", PORTFOLIO_DATA.contact.email);
    } catch {
      window.location.href = `mailto:${PORTFOLIO_DATA.contact.email}`;
    }
  }, [playClick, showToast]);

  const handleAudioToggleToast = useCallback(
    (enabled: boolean) => {
      showToast(
        enabled ? "TELEMETRY AUDIO ON" : "TELEMETRY AUDIO OFF",
        enabled ? "18ms tactile synthesis active" : "Micro-audio muted"
      );
    },
    [showToast]
  );

  return (
    <>
      <NavbarHud
        onOpenPalette={() => setPaletteOpen(true)}
        onAudioToggleToast={handleAudioToggleToast}
      />

      <main id="main-content">
        <HeroTelemetry onCopyEmail={handleCopyEmail} />
        <SystemsBento onSelectProject={setInspectedProject} />
        <CapabilitiesMatrix />
        <OperationalLog />
        <ContactConsole onCopyEmail={handleCopyEmail} />
      </main>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onInspectProject={setInspectedProject}
        onCopyEmail={handleCopyEmail}
      />

      <SystemInspector
        project={inspectedProject}
        onClose={() => setInspectedProject(null)}
      />

      <ToastSignal toast={toast} />
    </>
  );
}
