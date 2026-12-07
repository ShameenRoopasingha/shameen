"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface TelemetryAudioContextValue {
  enabled: boolean;
  toggleAudio: () => void;
  playClick: () => void;
}

const TelemetryAudioContext = createContext<TelemetryAudioContextValue>({
  enabled: false,
  toggleAudio: () => {},
  playClick: () => {},
});

export function TelemetryAudioProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const synthesizeClick = useCallback(() => {
    if (typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }

    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.018);

    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.02);
  }, []);

  const playClick = useCallback(() => {
    if (!enabled) return;
    synthesizeClick();
  }, [enabled, synthesizeClick]);

  const toggleAudio = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (next) {
        synthesizeClick();
      }
      return next;
    });
  }, [synthesizeClick]);

  return (
    <TelemetryAudioContext.Provider value={{ enabled, toggleAudio, playClick }}>
      {children}
    </TelemetryAudioContext.Provider>
  );
}

export function useTelemetryAudio() {
  return useContext(TelemetryAudioContext);
}
