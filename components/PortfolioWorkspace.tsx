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
import { useTelemetryAudio } from "@/hooks/useTelemetryAudio";
import type { PortfolioData, ProjectSystem } from "@/types/portfolio";

interface PortfolioWorkspaceProps {
  data: PortfolioData;
}

export function PortfolioWorkspace({ data }: PortfolioWorkspaceProps) {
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
      await navigator.clipboard.writeText(data.contact.email);
      showToast("EMAIL COPIED", data.contact.email);
    } catch {
      window.location.href = `mailto:${data.contact.email}`;
    }
  }, [data.contact.email, playClick, showToast]);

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
        identity={data.identity}
        onOpenPalette={() => setPaletteOpen(true)}
        onAudioToggleToast={handleAudioToggleToast}
      />

      <main id="main-content">
        <HeroTelemetry data={data} onCopyEmail={handleCopyEmail} />
        <SystemsBento
          projects={data.projects}
          onSelectProject={setInspectedProject}
        />
        <CapabilitiesMatrix capabilities={data.capabilities} />
        <OperationalLog operationalLog={data.operationalLog} />
        <ContactConsole
          identity={data.identity}
          social={data.social}
          contact={data.contact}
          onCopyEmail={handleCopyEmail}
        />
      </main>

      <CommandPalette
        data={data}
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
