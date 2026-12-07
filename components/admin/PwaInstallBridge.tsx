"use client";

import { Download, Share, X } from "lucide-react";
import { useEffect, useState } from "react";
import { HoloButton } from "@/components/ui/HoloButton";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallBridge() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    const checkIosTimer = window.setTimeout(() => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone ===
          true;
      const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
      if (isIos && !standalone) {
        setShowIosHint(true);
      }
    }, 80);

    return () => {
      window.clearTimeout(checkIosTimer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <>
      {deferredPrompt ? (
        <HoloButton
          type="button"
          variant="holo"
          onClick={handleInstall}
          className="min-h-[44px] px-3.5 font-mono text-xs"
        >
          <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>Install App</span>
        </HoloButton>
      ) : null}

      {showIosHint ? (
        <div className="flex w-full items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-3.5 py-2.5 font-mono text-[11px] text-[var(--ink-secondary)] sm:w-auto">
          <span className="inline-flex items-center gap-2">
            <Share
              className="h-3.5 w-3.5 shrink-0 text-[var(--ink-accent)]"
              strokeWidth={1.5}
            />
            <span>iOS: Tap Share → Add to Home Screen</span>
          </span>
          <button
            type="button"
            onClick={() => setShowIosHint(false)}
            aria-label="Dismiss iOS install hint"
            className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <X className="h-3 w-3" strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
    </>
  );
}
